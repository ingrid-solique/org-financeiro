import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { LiquidityTag } from '../investment/LiquidityTag';
import { formatDate, money } from '../../utils/format';
import type { AllocationValues, Goal, Investment } from '../../types';

interface AllocationDialogProps {
  goal: Goal | null;
  investments: Investment[];
  /** Percentual de cada título já usado por outras metas. */
  usedByOthers: Record<number, number>;
  onHide: () => void;
  onSave: (goal: Goal, values: AllocationValues[]) => Promise<void>;
}

const SOFT = { color: 'var(--color-text-soft)' } as const;

/** Define quanto do saldo de cada título conta para a meta (0 = não vinculado, 100 = vínculo direto). */
export function AllocationDialog({ goal, investments, usedByOthers, onHide, onSave }: AllocationDialogProps) {
  const [percents, setPercents] = useState<Record<number, number | null>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!goal) return;
    setPercents(Object.fromEntries(goal.allocations.map((a) => [a.investmentId, a.percent])));
  }, [goal]);

  if (!goal) return null;
  const current = goal;
  const linked = new Set(current.allocations.map((a) => a.investmentId));
  const rows = investments.filter((i) => !i.closed || linked.has(i.id));
  const total = rows.reduce((sum, i) => sum + (i.balance * (percents[i.id] ?? 0)) / 100, 0);

  async function save() {
    const values = rows
      .filter((i) => (percents[i.id] ?? 0) > 0)
      .map((i) => ({ investmentId: i.id, percent: percents[i.id] as number }));
    setSaving(true);
    try {
      await onSave(current, values);
      onHide();
    } catch {
      /* o interceptor já mostrou o erro; mantém o diálogo aberto */
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog header={`Títulos de ${current.name}`} visible onHide={onHide} modal style={{ width: 'min(500px, 96vw)' }}
      footer={<>
        <Button label="Cancelar" text onClick={onHide} />
        <Button label="Salvar" loading={saving} onClick={save} />
      </>}>
      {rows.length === 0 ? (
        <p style={SOFT}>Nenhum título aberto. Cadastre um na aba Carteira.</p>
      ) : (
        <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <small style={SOFT}>Quanto do saldo de cada título conta para esta meta. 100% é o título todo.</small>
          {rows.map((inv) => {
            const free = Math.max(0, 100 - (usedByOthers[inv.id] ?? 0));
            const late = (percents[inv.id] ?? 0) > 0 && inv.availableFrom !== null && inv.availableFrom > current.targetDate;
            return (
              <div key={inv.id}>
                <label htmlFor={`alloc-${inv.id}`} style={{ fontWeight: 600 }}>{inv.name}</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, margin: '4px 0 2px' }}>
                  <LiquidityTag liquidity={inv.liquidity} />
                  <small style={SOFT}>
                    {inv.maturityDate ? `Vence ${formatDate(inv.maturityDate)}` : 'Sem vencimento'}
                    {inv.liquidity === 'GRACE_PERIOD' && inv.graceUntil ? ` · carência até ${formatDate(inv.graceUntil)}` : ''}
                  </small>
                </div>
                <small style={{ ...SOFT, display: 'block' }}>
                  Saldo {money(inv.balance)}{inv.bankName ? ` · ${inv.bankName}` : ''} · livre {free}%
                </small>
                <InputNumber id={`alloc-${inv.id}`} value={percents[inv.id] ?? null} suffix=" %" min={0} max={free}
                  maxFractionDigits={2} locale="pt-BR" placeholder="0 %" style={{ marginTop: 4 }} disabled={free === 0}
                  onValueChange={(e) => setPercents((p) => ({ ...p, [inv.id]: e.value ?? null }))} />
                {late && inv.availableFrom && (
                  <small style={{ color: 'var(--color-out)', display: 'block' }}>
                    Disponível só em {formatDate(inv.availableFrom)}, depois do prazo da meta.
                  </small>
                )}
              </div>
            );
          })}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
            <span>Conta para a meta</span>
            <span>{money(total)} de {money(current.targetAmount)}</span>
          </div>
        </div>
      )}
    </Dialog>
  );
}
