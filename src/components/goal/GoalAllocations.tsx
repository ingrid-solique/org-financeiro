import { formatDate, money } from '../../utils/format';
import type { Goal } from '../../types';

const SOFT = { color: 'var(--color-text-soft)' } as const;

/** Títulos que contam para a meta e se cada um fica disponível até o prazo. */
export function GoalAllocations({ goal }: { goal: Goal }) {
  if (goal.allocations.length === 0) {
    return <p style={{ ...SOFT, fontSize: 13, margin: '12px 0 0' }}>Nenhum título vinculado a esta meta.</p>;
  }
  const late = goal.allocations.filter((a) => a.deadlineStatus === 'LATE');

  return (
    <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {goal.allocations.map((a) => (
        <div key={a.investmentId} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14 }}>
          <span style={{ minWidth: 0 }}>
            <span style={{ fontWeight: 600 }}>{a.investmentName}</span>
            {a.closed && <span style={SOFT}> · encerrado</span>}
            <span style={{ ...SOFT, display: 'block', fontSize: 12 }}>
              {a.percent}% de {money(a.balance)}{a.bankName ? ` · ${a.bankName}` : ''}
            </span>
          </span>
          <strong style={{ whiteSpace: 'nowrap' }}>{money(a.contribution)}</strong>
        </div>
      ))}
      {late.length === 0 ? (
        <div style={{ fontSize: 13, color: 'var(--color-in)' }} role="status">
          <i className="pi pi-check-circle" aria-hidden /> Todos os títulos ficam disponíveis até o prazo.
        </div>
      ) : (
        <div style={{ fontSize: 13, color: 'var(--color-out)', display: 'flex', flexDirection: 'column', gap: 2 }} role="alert">
          {late.map((a) => (
            <span key={a.investmentId}>
              <i className="pi pi-exclamation-triangle" aria-hidden /> {a.investmentName} só fica disponível em{' '}
              {a.availableFrom ? formatDate(a.availableFrom) : '—'}, {a.daysLate} {a.daysLate === 1 ? 'dia' : 'dias'} depois do prazo.
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
