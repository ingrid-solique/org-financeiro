import { money, percent, signedMoney, yieldColor } from '../../utils/format';
import type { Portfolio } from '../../types';

/** Um número em destaque: o saldo investido hoje, com o rendimento logo abaixo. */
export function PortfolioSummary({ portfolio, loading }: { portfolio: Portfolio | null; loading: boolean }) {
  const balance = portfolio?.totalBalance ?? 0;
  const deposited = portfolio?.totalDeposited ?? 0;
  const gain = portfolio?.totalYield ?? 0;

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div className="summary-label">Saldo investido</div>
      <div style={{ fontSize: 30, fontWeight: 700, margin: '4px 0 10px' }}>{loading ? '…' : money(balance)}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', fontSize: 14 }}>
        <span style={{ color: 'var(--color-text-soft)' }}>Aportado {loading ? '…' : money(deposited)}</span>
        <span style={{ color: yieldColor(gain), fontWeight: 600 }}>
          {loading ? '…' : `${signedMoney(gain)} (${percent(portfolio?.totalYieldPercent ?? 0)})`}
        </span>
      </div>
    </div>
  );
}
