import { money } from '../../utils/format';
import type { CategoryTotal } from '../../types';

/** Gasto por categoria dentro de uma fatura. */
export function CategoryTotals({ items }: { items: CategoryTotal[] }) {
  if (items.length === 0) return null;

  return (
    <div>
      <div className="summary-label" style={{ marginBottom: 8 }}>Por categoria</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map((c) => (
          <div key={c.categoryId ?? 'none'}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: c.categoryColor, flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.categoryName}</span>
            </span>
            <strong>{money(c.total)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
