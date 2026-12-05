import { InputNumber } from 'primereact/inputnumber';
import { ToggleButton } from 'primereact/togglebutton';

interface InstallmentFieldsProps {
  installments: number | null;
  onInstallmentsChange: (n: number | null) => void;
  equalInstallments: boolean;
  onEqualChange: (eq: boolean) => void;
  installmentValues: number[];
  onValuesChange: (values: number[]) => void;
  baseAmount: number | null;
}

export function InstallmentFields({
  installments, onInstallmentsChange,
  equalInstallments, onEqualChange,
  installmentValues, onValuesChange,
  baseAmount,
}: InstallmentFieldsProps) {

  function handleCountChange(n: number | null) {
    onInstallmentsChange(n);
    if (n && n >= 2) {
      const each = baseAmount && !equalInstallments ? 0 : (baseAmount ?? 0) / n;
      onValuesChange(Array.from({ length: n }, () => parseFloat(each.toFixed(2))));
    }
  }

  function updateValue(index: number, val: number | null) {
    const next = [...installmentValues];
    next[index] = val ?? 0;
    onValuesChange(next);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div style={{ flex: '0 0 auto' }}>
          <label htmlFor="inst-count" style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>
            Número de parcelas
          </label>
          <InputNumber
            id="inst-count"
            value={installments}
            onValueChange={(e) => handleCountChange(e.value as number | null)}
            min={2}
            max={360}
            useGrouping={false}
            style={{ width: 110 }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Parcelas iguais?</label>
          <ToggleButton
            checked={equalInstallments}
            onChange={(e) => onEqualChange(e.value)}
            onLabel="Sim"
            offLabel="Não"
            onIcon="pi pi-check"
            offIcon="pi pi-pencil"
          />
        </div>
      </div>

      {!equalInstallments && installments && installments >= 2 && (
        <div>
          <label style={{ display: 'block', marginBottom: 6, fontSize: 14 }}>
            Valor de cada parcela (R$)
          </label>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
            gap: 8,
            maxHeight: 200,
            overflowY: 'auto',
            padding: '4px 2px',
          }}>
            {Array.from({ length: installments }, (_, i) => (
              <div key={i}>
                <label style={{ fontSize: 12, color: 'var(--color-text-soft)' }}>
                  Parcela {i + 1}
                </label>
                <InputNumber
                  value={installmentValues[i] ?? null}
                  onValueChange={(e) => updateValue(i, e.value as number | null)}
                  mode="currency"
                  currency="BRL"
                  locale="pt-BR"
                  min={0.01}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {equalInstallments && installments && installments >= 2 && baseAmount && (
        <p style={{ fontSize: 13, color: 'var(--color-text-soft)', margin: 0 }}>
          {installments}x de{' '}
          <strong>
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
              .format(baseAmount / installments)}
          </strong>
        </p>
      )}
    </div>
  );
}
