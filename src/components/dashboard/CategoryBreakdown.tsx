import { money, percent, signedMoney } from '../../utils/format';
import type { CategoryTotal } from '../../types';

function Dot({ color }: { color: string }) {
  return <span style={{ width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0 }} />;
}

const NAME = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const;

/**
 * Para onde vai o dinheiro: cada categoria com valor, % e barra proporcional. Categorias que ficaram
 * negativas no mês (estorno maior que o gasto) aparecem embaixo, em verde, como abatimento.
 */
export function CategoryBreakdown({ items }: { items: CategoryTotal[] }) {
  const positive = items.filter((c) => c.total > 0);
  const negative = items.filter((c) => c.total < 0).sort((a, b) => a.total - b.total);
  const total = positive.reduce((sum, c) => sum + c.total, 0);
  if (positive.length === 0 && negative.length === 0) return null;
  const max = positive[0]?.total ?? 0;

  return (
    <div className="card">
      <div className="summary-label" style={{ marginBottom: 12 }}>Para onde vai o dinheiro</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {positive.map((c) => (
          <div key={c.categoryId ?? 'none'}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <Dot color={c.categoryColor} />
                <span style={NAME}>{c.categoryName}</span>
              </span>
              <span style={{ whiteSpace: 'nowrap' }}>
                <strong>{money(c.total)}</strong>{' '}
                <small style={{ color: 'var(--color-text-soft)' }}>{percent((c.total * 100) / total)}</small>
              </span>
            </div>
            <div style={{ height: 6, borderRadius: 3, background: 'var(--color-border)', marginTop: 6 }} role="presentation">
              <div style={{ width: `${(c.total * 100) / max}%`, height: '100%', borderRadius: 3, background: c.categoryColor }} />
            </div>
          </div>
        ))}
      </div>
      {negative.length > 0 && (
        <div style={{ marginTop: positive.length ? 16 : 0, paddingTop: positive.length ? 12 : 0,
          borderTop: positive.length ? '1px solid var(--color-border)' : undefined }}>
          <small style={{ color: 'var(--color-text-soft)' }}>Estornos maiores que o gasto no mês</small>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            {negative.map((c) => (
              <div key={c.categoryId ?? 'none'} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <Dot color={c.categoryColor} />
                  <span style={NAME}>{c.categoryName}</span>
                </span>
                <strong style={{ color: 'var(--color-in)', whiteSpace: 'nowrap' }}>{signedMoney(c.total)}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
