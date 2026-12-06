import { useCallback, useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { confirmDialog } from 'primereact/confirmdialog';
import { CATEGORY_COLORS, ColorPicker } from '../ColorPicker';
import { notify } from '../ToastHost';
import { createCategory, deleteCategory, listCategories, updateCategory } from '../../api/categories';
import { sortCategories } from '../../utils/categories';
import type { Category } from '../../types';

const SOFT = { color: 'var(--color-text-soft)' } as const;

function usage(count: number | undefined): string {
  if (!count) return 'Sem despesas';
  return count === 1 ? '1 despesa' : `${count} despesas`;
}

/** Cadastro de categorias com cor: criar, editar e excluir (as despesas ficam sem categoria). */
export function CategoryManager() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState(CATEGORY_COLORS[0]);
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try { setItems(sortCategories(await listCategories())); } catch { /* interceptor */ } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  function reset() { setEditing(null); setName(''); setColor(CATEGORY_COLORS[0]); setDescription(''); }

  function startEdit(cat: Category) {
    setEditing(cat); setName(cat.name); setColor(cat.color); setDescription(cat.description ?? '');
  }

  async function save() {
    const value = name.trim();
    if (!value) return;
    setSaving(true);
    try {
      const text = description.trim();
      if (editing) await updateCategory(editing.id, value, color, text); else await createCategory(value, color, text);
      notify({ severity: 'success', summary: editing ? 'Categoria alterada' : 'Categoria criada', detail: value });
      reset();
      await load();
    } catch { /* interceptor */ } finally { setSaving(false); }
  }

  function remove(cat: Category) {
    const used = cat.inUse ?? 0;
    confirmDialog({
      header: 'Confirmar exclusão', icon: 'pi pi-exclamation-triangle',
      message: used > 0
        ? `Excluir "${cat.name}"? ${usage(used)} ficarão sem categoria.`
        : `Excluir "${cat.name}"?`,
      acceptLabel: 'Excluir', rejectLabel: 'Cancelar', acceptClassName: 'p-button-danger',
      accept: async () => {
        try {
          await deleteCategory(cat.id);
          notify({ severity: 'info', summary: 'Categoria excluída', detail: cat.name });
          if (editing?.id === cat.id) reset();
          await load();
        } catch { /* interceptor */ }
      },
    });
  }

  return (
    <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <label htmlFor="cm-name">{editing ? `Editar "${editing.name}"` : 'Nova categoria'}</label>
        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
          <InputText id="cm-name" value={name} maxLength={80} placeholder="Nome" style={{ flex: 1, minWidth: 0 }}
            onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} />
          <Button label={editing ? 'Salvar' : 'Adicionar'} loading={saving} disabled={!name.trim()}
            style={{ width: 'auto', whiteSpace: 'nowrap', flexShrink: 0 }} onClick={save} />
          {editing && <Button icon="pi pi-times" text rounded aria-label="Cancelar edição" style={{ width: 'auto' }} onClick={reset} />}
        </div>
      </div>
      <div>
        <label htmlFor="cm-desc">Descrição (opcional)</label>
        <InputText id="cm-desc" value={description} maxLength={200} placeholder="Ex: supermercado, feira e padaria"
          style={{ marginTop: 4 }} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <ColorPicker value={color} onChange={setColor} />
      {loading ? <small style={SOFT}>Carregando…</small> : items.length === 0 ? (
        <small style={SOFT}>Nenhuma categoria. Cadastre a primeira.</small>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
          {items.map((cat) => (
            <div key={cat.id} style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44 }}>
              <span style={{ width: 12, height: 12, borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cat.name}</div>
                {cat.description && (
                  <div style={{ fontSize: 13, color: 'var(--color-text)', overflowWrap: 'anywhere' }}>{cat.description}</div>
                )}
                <small style={SOFT}>{usage(cat.inUse)}</small>
              </div>
              <Button icon="pi pi-pencil" text rounded aria-label={`Editar ${cat.name}`} style={{ width: 'auto' }}
                onClick={() => startEdit(cat)} />
              <Button icon="pi pi-trash" text rounded severity="danger" aria-label={`Excluir ${cat.name}`}
                style={{ width: 'auto' }} onClick={() => remove(cat)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
