import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputNumber } from 'primereact/inputnumber';
import { RadioButton } from 'primereact/radiobutton';
import { Button } from 'primereact/button';
import { confirmDialog } from 'primereact/confirmdialog';
import { money, monthNameSlashYear } from '../../utils/format';
import type { BudgetItem } from '../../types';

interface BudgetEditDialogProps {
  item: BudgetItem | null;
  month: string;
  onHide: () => void;
  /** amount 0 remove o orçamento. */
  onSave: (item: BudgetItem, amount: number, onlyThisMonth: boolean) => Promise<void>;
}

const SOFT = { color: 'var(--color-text-soft)' } as const;

/** Valor de uma categoria, valendo do mês em diante ou só no mês. */
export function BudgetEditDialog({ item, month, onHide, onSave }: BudgetEditDialogProps) {
  const [amount, setAmount] = useState<number | null>(null);
  const [onlyThisMonth, setOnlyThisMonth] = useState(false);
  const [saving, setSaving] = useState(false);
  const label = monthNameSlashYear(month);

  useEffect(() => {
    if (!item) return;
    setAmount(item.budget);
    setOnlyThisMonth(false);
  }, [item]);

  async function save(value: number) {
    if (!item) return;
    setSaving(true);
    try {
      await onSave(item, value, onlyThisMonth);
      onHide();
    } catch { /* o interceptor já mostrou o erro */ } finally { setSaving(false); }
  }

  function remove() {
    if (!item) return;
    confirmDialog({
      header: 'Remover orçamento', icon: 'pi pi-exclamation-triangle',
      message: onlyThisMonth
        ? `Remover o orçamento de "${item.categoryName}" só em ${label}?`
        : `Remover o orçamento de "${item.categoryName}" de ${label} em diante?`,
      acceptLabel: 'Remover', rejectLabel: 'Cancelar', acceptClassName: 'p-button-danger',
      accept: () => save(0),
    });
  }

  const canSave = amount != null && amount > 0 && !saving;
  return (
    <Dialog header={item ? `Orçamento · ${item.categoryName}` : ''} visible={!!item} onHide={onHide}
      style={{ width: 'min(420px, 94vw)' }} modal
      footer={<div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        {item?.budget != null && (
          <Button label="Remover" text severity="danger" disabled={saving} onClick={remove} style={{ marginRight: 'auto' }} />
        )}
        <Button label="Cancelar" text onClick={onHide} />
        <Button label="Salvar" loading={saving} disabled={!canSave} onClick={() => amount && save(amount)} />
      </div>}>
      <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <small style={SOFT}>Gasto em {label}: <strong>{money(item?.spent ?? 0)}</strong></small>
        <div>
          <label htmlFor="bg-amount">Valor mensal (R$)</label>
          <InputNumber inputId="bg-amount" value={amount} mode="currency" currency="BRL" locale="pt-BR" min={0.01}
            style={{ marginTop: 4 }} autoFocus onValueChange={(e) => setAmount(e.value as number | null)} />
        </div>
        <div role="radiogroup" aria-label="Quando vale" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {[
            { value: false, text: `De ${label} em diante` },
            { value: true, text: `Só em ${label}` },
          ].map((option) => (
            <div key={String(option.value)} style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44 }}>
              <RadioButton inputId={`bg-only-${option.value}`} checked={onlyThisMonth === option.value}
                onChange={() => setOnlyThisMonth(option.value)} />
              <label htmlFor={`bg-only-${option.value}`}>{option.text}</label>
            </div>
          ))}
          {onlyThisMonth && <small style={SOFT}>No mês seguinte volta o valor que vale hoje.</small>}
        </div>
      </div>
    </Dialog>
  );
}
