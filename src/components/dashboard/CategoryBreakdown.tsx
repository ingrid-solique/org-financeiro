import { money, percent } from '../../utils/format';
import type { CategoryTotal } from '../../types';

/** Para onde vai o dinheiro: cada categoria com valor, % do total e uma barra proporcional. */
export function CategoryBreakdown({ items }: { items: CategoryTotal[] }) {
  const positive = items.filter((c) => c.total > 0);
  const total = positive.reduce((sum, c) => sum + c.total, 0);
  if (positive.length === 0 || total <= 0) return null;
  const max = positive[0].total;

  return (
    <div className="card">
      <div className="summary-label" style={{ marginBottom: 12 }}>Para onde vai o dinheiro</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {positive.map((c) => (
          <div key={c.categoryId ?? 'none'}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: c.categoryColor, flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.categoryName}</span>
              </span>
              <span style={{ whiteSpace: 'nowrap' }}>
                <strong>{money(c.total)}</strong>{' '}
                <small style={{ color: 'var(--color-text-soft)' }}>{percent((c.total * 100) / total)}</small>
              </span>
            </div>
            <div style={{ height: 6, borderRadius: 3, background: 'var(--color-border)', marginTop: 6 }}
              role="presentation">
              <div style={{ width: `${(c.total * 100) / max}%`, height: '100%', borderRadius: 3, background: c.categoryColor }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
