import { Checkbox } from 'primereact/checkbox';
import { Dropdown } from 'primereact/dropdown';
import { categoryItemTemplate } from '../CategoryField';
import { formatDate, money } from '../../utils/format';
import type { Category } from '../../types';
import type { ReviewGroup } from '../../hooks/useImportReview';

interface ImportGroupCardProps {
  group: ReviewGroup;
  categories: Category[];
  categoryId: number | null;
  included: boolean;
  onToggle: (key: string) => void;
  onCategory: (key: string, categoryId: number | null) => void;
}

const SOURCE_HINT = {
  HISTORY: 'Sugerida pelo seu histórico',
  KEYWORD: 'Sugerida por palavra comum',
} as const;

/** Um estabelecimento da fatura: a categoria escolhida vale para todas as compras dele. */
export function ImportGroupCard({ group, categories, categoryId, included, onToggle, onCategory }: ImportGroupCardProps) {
  const suggested = group.suggestionSource && categoryId === group.suggestedCategoryId;
  const inputId = `grp-${group.key.replace(/\s+/g, '-')}`;

  return (
    <div className="card" style={{ opacity: included ? 1 : 0.5, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Checkbox
          inputId={inputId}
          checked={included}
          onChange={() => onToggle(group.key)}
          aria-label={`Importar ${group.name}`}
        />
        <label htmlFor={inputId} style={{ flex: 1, minWidth: 0, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {group.name}
        </label>
        <span className="amount" style={{ color: group.total < 0 ? 'var(--color-in)' : 'var(--color-out)', fontWeight: 700 }}>
          {money(group.total)}
        </span>
      </div>

      <Dropdown
        value={categoryId}
        options={categories}
        onChange={(e) => onCategory(group.key, e.value ?? null)}
        optionLabel="name"
        optionValue="id"
        placeholder="Sem categoria"
        showClear
        filter
        disabled={!included}
        itemTemplate={categoryItemTemplate}
        aria-label={`Categoria de ${group.name}`}
        style={{ width: '100%' }}
      />
      {suggested && group.suggestionSource && (
        <small style={{ color: 'var(--color-text-soft)', marginTop: -4 }}>{SOURCE_HINT[group.suggestionSource]}</small>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 13, color: 'var(--color-text-soft)' }}>
        {group.rows.map((row) => (
          <div key={row.externalId} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <span>{formatDate(row.date)}{row.installmentInfo ? ` · parcela ${row.installmentInfo}` : ''}</span>
            <span>{money(row.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
