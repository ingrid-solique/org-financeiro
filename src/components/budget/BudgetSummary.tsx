import { money } from '../../utils/format';
import type { BudgetTotals } from '../../types';

interface BudgetSummaryProps {
  totals: BudgetTotals | null;
  loading: boolean;
}

/** Um número em destaque (quanto ainda cabe no orçamento) e o contexto logo abaixo. */
export function BudgetSummary({ totals, loading }: BudgetSummaryProps) {
  if (loading && !totals) {
    return <div className="card" style={{ marginBottom: 16, minHeight: 116 }} aria-busy="true" />;
  }
  if (!totals) return null;
  const over = totals.available < 0;
  const leftoverNegative = totals.projectedLeftover < 0;

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div className="summary-label">{over ? 'Acima do orçamento' : 'Disponível no orçamento'}</div>
      <div className={`summary-value ${over ? 'out' : ''}`} style={{ fontSize: 28 }}>
        {money(Math.abs(totals.available))}
      </div>
      <div style={{ fontSize: 14, marginTop: 4 }}>
        Orçado <strong>{money(totals.budgeted)}</strong> · Gasto <strong>{money(totals.spentBudgeted)}</strong>
      </div>
      {totals.spentUnbudgeted !== 0 && (
        <div style={{ fontSize: 13, color: 'var(--color-text-soft)', marginTop: 2 }}>
          Fora do orçamento: {money(totals.spentUnbudgeted)}
        </div>
      )}
      <div style={{ fontSize: 13, color: 'var(--color-text-soft)', marginTop: 10, paddingTop: 10,
        borderTop: '1px solid var(--color-border)' }}>
        Receitas previstas {money(totals.expectedIncome)} · se cumprir o orçamento,{' '}
        {leftoverNegative ? 'faltam' : 'sobram'}{' '}
        <strong style={{ color: leftoverNegative ? 'var(--color-out)' : 'var(--color-in)' }}>
          {money(Math.abs(totals.projectedLeftover))}
        </strong>
      </div>
    </div>
  );
}
