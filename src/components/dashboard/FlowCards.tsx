import { Button } from 'primereact/button';
import { money } from '../../utils/format';
import type { Dashboard } from '../../types';

interface FlowCardsProps {
  data: Dashboard | null;
  loading: boolean;
  onOpenIncomes: () => void;
  onOpenExpenses: () => void;
}

const SOFT = { fontSize: 13, color: 'var(--color-text-soft)' } as const;

/** Entra (verde) e sai (vermelho), cada um com o que já aconteceu e o que falta. */
export function FlowCards({ data, loading, onOpenIncomes, onOpenExpenses }: FlowCardsProps) {
  const show = (value: number | undefined) => (loading || value === undefined ? '…' : money(value));
  const overdue = data?.expense.overdue ?? 0;

  return (
    <div className="summary-strip" style={{ gridTemplateColumns: '1fr 1fr' }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div className="summary-label">Entra</div>
        <div className="summary-value in">{show(data?.income.total)}</div>
        <span style={SOFT}>Recebido {show(data?.income.received)}</span>
        <span style={SOFT}>A receber {show(data?.income.pending)}</span>
        <Button label="Ver receitas" link size="small" style={{ alignSelf: 'flex-start', padding: '8px 0', marginTop: 'auto' }}
          onClick={onOpenIncomes} />
      </div>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div className="summary-label">Sai</div>
        <div className="summary-value out">{show(data?.expense.total)}</div>
        <span style={SOFT}>Pago {show(data?.expense.paid)}</span>
        <span style={SOFT}>A pagar {show(data?.expense.pending)}</span>
        {!loading && overdue > 0 && (
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-out)' }}>{money(overdue)} atrasado</span>
        )}
        {!loading && data?.view === 'COMPETENCE' && (
          <span style={{ ...SOFT, marginTop: 4, paddingTop: 4, borderTop: '1px solid var(--color-border)' }}>
            Pagamentos do mês (tela de Despesas): <strong style={{ color: 'var(--color-text)' }}>{money(data.paymentsTotal)}</strong>
          </span>
        )}
        <Button label="Ver despesas" link size="small" style={{ alignSelf: 'flex-start', padding: '8px 0', marginTop: 'auto' }}
          onClick={onOpenExpenses} />
      </div>
    </div>
  );
}
