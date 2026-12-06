import { useEffect, useState } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { CategoryQuickAdd } from './CategoryQuickAdd';
import { sortCategories } from '../utils/categories';
import type { Category } from '../types';

interface CategoryFieldProps {
  id: string;
  categories: Category[];
  value: number | null;
  onChange: (id: number | null) => void;
}

/** Painel com largura limitada: a descrição quebra linha em vez de alargar além do modal. */
export const CATEGORY_PANEL_CLASS = 'category-panel';

/** Opção do dropdown de categoria: bolinha com a cor + nome e, abaixo, a descrição (até 2 linhas). */
export function categoryItemTemplate(cat: Category) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
      <span style={{ width: 10, height: 10, borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
      <span style={{ minWidth: 0 }}>
        {cat.name}
        {cat.description && <small className="category-option-desc">{cat.description}</small>}
      </span>
    </div>
  );
}

/** Dropdown de categoria com botão "+" para criar uma nova inline. */
export function CategoryField({ id, categories, value, onChange }: CategoryFieldProps) {
  const [local, setLocal] = useState<Category[]>(categories);
  const [quickAdd, setQuickAdd] = useState(false);

  useEffect(() => { setLocal(categories); }, [categories]);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <label htmlFor={id} style={{ margin: 0 }}>Categoria</label>
        <Button
          icon="pi pi-plus" text rounded size="small"
          aria-label="Criar nova categoria"
          onClick={() => setQuickAdd(true)}
          style={{ color: 'var(--color-primary)', padding: '2px 6px' }}
        />
      </div>
      <Dropdown
        id={id}
        value={value}
        options={sortCategories(local)}
        onChange={(e) => onChange(e.value ?? null)}
        optionLabel="name"
        optionValue="id"
        placeholder="Selecione (opcional)"
        showClear
        itemTemplate={categoryItemTemplate}
        panelClassName={CATEGORY_PANEL_CLASS}
      />
      <CategoryQuickAdd
        visible={quickAdd}
        onHide={() => setQuickAdd(false)}
        onCreated={(cat) => { setLocal((p) => [...p, cat]); onChange(cat.id); }}
      />
    </div>
  );
}
