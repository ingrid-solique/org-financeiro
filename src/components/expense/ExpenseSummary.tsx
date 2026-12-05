import { money } from '../../utils/format';

interface ExpenseSummaryProps {
  totalPaid: number;
  totalPending: number;
  loading: boolean;
  /** Rótulos e cor do pendente mudam entre despesas (vermelho) e receitas (neutro). */
  paidLabel?: string;
  pendingLabel?: string;
  pendingClass?: 'out' | '';
}

export function ExpenseSummary({
  totalPaid, totalPending, loading,
  paidLabel = 'Pago', pendingLabel = 'Pendente', pendingClass = 'out',
}: ExpenseSummaryProps) {
  return (
    <div className="summary-strip">
      <div className="card">
        <div className="summary-label">{paidLabel}</div>
        <div className="summary-value in">{loading ? '…' : money(totalPaid)}</div>
      </div>
      <div className="card">
        <div className="summary-label">{pendingLabel}</div>
        <div className={`summary-value ${pendingClass}`}>{loading ? '…' : money(totalPending)}</div>
      </div>
      <div className="card" style={{ gridColumn: 'span 2' }}>
        <div className="summary-label">Total do mês</div>
        <div className="summary-value">{loading ? '…' : money(totalPaid + totalPending)}</div>
      </div>
    </div>
  );
}
