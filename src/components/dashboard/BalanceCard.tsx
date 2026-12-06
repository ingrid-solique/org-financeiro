import { money, signedMoney, yieldColor } from '../../utils/format';
import type { Dashboard } from '../../types';

/** O número principal da tela: quanto sobra no mês (entra - sai), com o realizado até agora. */
export function BalanceCard({ data, loading }: { data: Dashboard | null; loading: boolean }) {
  const balance = data?.balance ?? 0;
  return (
    <div className="card" style={{ marginBottom: 12 }}>
      <div className="summary-label">Saldo previsto do mês</div>
      <div style={{ fontSize: 32, fontWeight: 700, margin: '4px 0 6px', color: loading ? undefined : yieldColor(balance) }}>
        {loading || !data ? '…' : signedMoney(balance)}
      </div>
      <div style={{ fontSize: 14, color: 'var(--color-text-soft)' }}>
        Realizado até agora: {loading || !data ? '…' : (
          <strong style={{ color: yieldColor(data.realizedBalance) }}>{money(data.realizedBalance)}</strong>
        )}
      </div>
    </div>
  );
}
