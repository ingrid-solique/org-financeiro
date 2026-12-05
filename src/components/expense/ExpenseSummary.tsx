import { money } from '../../utils/format';

interface ExpenseSummaryProps {
  totalPaid: number;
  totalPending: number;
  loading: boolean;
}

export function ExpenseSummary({ totalPaid, totalPending, loading }: ExpenseSummaryProps) {
  return (
    <div className="summary-strip">
      <div className="card">
        <div className="summary-label">Pago</div>
        <div className="summary-value in">{loading ? '…' : money(totalPaid)}</div>
      </div>
      <div className="card">
        <div className="summary-label">Pendente</div>
        <div className="summary-value out">{loading ? '…' : money(totalPending)}</div>
      </div>
      <div className="card" style={{ gridColumn: 'span 2' }}>
        <div className="summary-label">Total do mês</div>
        <div className="summary-value">{loading ? '…' : money(totalPaid + totalPending)}</div>
      </div>
    </div>
  );
}
