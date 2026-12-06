import { Checkbox } from 'primereact/checkbox';
import { Dropdown } from 'primereact/dropdown';
import { CATEGORY_PANEL_CLASS, categoryItemTemplate } from '../CategoryField';
import { formatDate, money } from '../../utils/format';
import type { Category } from '../../types';
import type { ReviewRow } from '../../hooks/useImportReview';

interface ImportRowCardProps {
  row: ReviewRow;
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

/** Uma compra da fatura, com a categoria própria (lojas como Amazon e Shopee têm compras de tudo). */
export function ImportRowCard({ row, categories, categoryId, included, onToggle, onCategory }: ImportRowCardProps) {
  const suggested = row.suggestionSource && categoryId === row.suggestedCategoryId;
  const inputId = `imp-${row.key}`;
  return (
    <div className="card" style={{ opacity: included ? 1 : 0.5, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Checkbox inputId={inputId} checked={included} onChange={() => onToggle(row.key)}
          aria-label={`Importar ${row.description} de ${formatDate(row.date)}`} />
        <label htmlFor={inputId} style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: 'block', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {row.description}
          </span>
          <small style={{ color: 'var(--color-text-soft)' }}>
            {formatDate(row.date)}{row.installmentInfo ? ` · parcela ${row.installmentInfo}` : ''}
          </small>
        </label>
        <span className="amount" style={{ color: row.amount < 0 ? 'var(--color-in)' : 'var(--color-out)', fontWeight: 700 }}>
          {money(row.amount)}
        </span>
      </div>
      <Dropdown
        value={categoryId}
        options={categories}
        onChange={(e) => onCategory(row.key, e.value ?? null)}
        optionLabel="name"
        optionValue="id"
        placeholder="Sem categoria"
        showClear
        filter
        disabled={!included}
        itemTemplate={categoryItemTemplate}
        panelClassName={CATEGORY_PANEL_CLASS}
        aria-label={`Categoria de ${row.description} de ${formatDate(row.date)}`}
        style={{ width: '100%' }}
      />
      {suggested && row.suggestionSource && (
        <small style={{ color: 'var(--color-text-soft)', marginTop: -2 }}>{SOURCE_HINT[row.suggestionSource]}</small>
      )}
    </div>
  );
}
