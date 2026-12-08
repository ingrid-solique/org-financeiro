import { useEffect, useRef, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputNumber } from 'primereact/inputnumber';
import { Checkbox } from 'primereact/checkbox';
import { Button } from 'primereact/button';
import { getBudgetSuggestions } from '../../api/budgets';
import { money, monthNameSlashYear } from '../../utils/format';
import type { BudgetItem, BudgetSuggestion } from '../../types';

interface BudgetSuggestionDialogProps {
  visible: boolean;
  month: string;
  /** Orçamento atual, para mostrar o valor que seria trocado. */
  current: BudgetItem[];
  onHide: () => void;
  onApply: (items: { categoryId: number; amount: number }[]) => Promise<void>;
}

interface Row extends BudgetSuggestion { include: boolean; value: number | null }

const SOFT = { color: 'var(--color-text-soft)' } as const;

/** Sugere o valor de cada categoria pela média dos 3 meses anteriores; dá para ajustar antes de aplicar. */
export function BudgetSuggestionDialog({ visible, month, current, onHide, onApply }: BudgetSuggestionDialogProps) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [months, setMonths] = useState(0);
  const [saving, setSaving] = useState(false);
  const hide = useRef(onHide);
  hide.current = onHide;

  useEffect(() => {
    if (!visible) { setRows(null); return; }
    let cancelled = false;
    getBudgetSuggestions(month).then((data) => {
      if (cancelled) return;
      setMonths(data.basedOnMonths);
      setRows(data.items.map((s) => ({ ...s, include: true, value: s.amount })));
    }).catch(() => { if (!cancelled) hide.current(); });
    return () => { cancelled = true; };
  }, [visible, month]);

  const chosen = (rows ?? []).filter((r) => r.include && r.value && r.value > 0);
  const update = (id: number, patch: Partial<Row>) =>
    setRows((prev) => prev?.map((r) => (r.categoryId === id ? { ...r, ...patch } : r)) ?? null);
  const currentOf = (id: number) => current.find((c) => c.categoryId === id)?.budget ?? null;

  async function apply() {
    setSaving(true);
    try {
      await onApply(chosen.map((r) => ({ categoryId: r.categoryId, amount: r.value as number })));
      onHide();
    } catch { /* o interceptor já mostrou o erro */ } finally { setSaving(false); }
  }

  return (
    <Dialog header="Sugerir valores" visible={visible} onHide={onHide} style={{ width: 'min(480px, 96vw)' }} modal
      footer={<>
        <Button label="Cancelar" text onClick={onHide} />
        <Button label={`Aplicar ${chosen.length} ${chosen.length === 1 ? 'valor' : 'valores'}`} loading={saving}
          disabled={chosen.length === 0 || saving} onClick={apply} />
      </>}>
      {!rows ? (
        <p style={{ ...SOFT, textAlign: 'center' }}>Calculando…</p>
      ) : rows.length === 0 ? (
        <div className="empty-state" style={{ padding: '24px 8px' }}>
          <i className="pi pi-chart-bar" />
          <p>Ainda não há despesas com categoria nos 3 meses antes de {monthNameSlashYear(month)}.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <small style={{ ...SOFT, marginBottom: 8 }}>
            Média do que foi pago {months === 1 ? 'no último mês' : `nos últimos ${months} meses`}, arredondada
            para cima. Vale de {monthNameSlashYear(month)} em diante; ajuste o que quiser.
          </small>
          {rows.map((r) => {
            const now = currentOf(r.categoryId);
            return (
              <div key={r.categoryId} style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 52 }}>
                <Checkbox inputId={`sg-${r.categoryId}`} checked={r.include}
                  onChange={(e) => update(r.categoryId, { include: !!e.checked })} />
                <label htmlFor={`sg-${r.categoryId}`} style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span aria-hidden style={{ width: 10, height: 10, borderRadius: '50%', background: r.categoryColor, flexShrink: 0 }} />
                    <span className="budget-name">{r.categoryName}</span>
                  </span>
                  {now != null && <small style={SOFT}>atual {money(now)}</small>}
                </label>
                <InputNumber value={r.value} mode="currency" currency="BRL" locale="pt-BR" min={0}
                  aria-label={`Valor sugerido para ${r.categoryName}`} disabled={!r.include}
                  inputStyle={{ width: 120, textAlign: 'right' }}
                  onValueChange={(e) => update(r.categoryId, { value: e.value as number | null })} />
              </div>
            );
          })}
        </div>
      )}
    </Dialog>
  );
}
