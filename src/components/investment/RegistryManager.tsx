import { useState } from 'react';
import { Button } from 'primereact/button';
import { confirmDialog } from 'primereact/confirmdialog';
import { InputText } from 'primereact/inputtext';
import { notify } from '../ToastHost';
import { useRegistry } from '../../hooks/useRegistry';
import type { RegistryApi } from '../../api/registries';
import type { RegistryItem } from '../../types';

interface RegistryManagerProps {
  api: RegistryApi;
  /** Singular em minúsculas, para os textos: "titular", "banco". */
  noun: string;
  enabled: boolean;
  /** Avisa que algo mudou (a lista de títulos pode mostrar nomes antigos). */
  onChanged: () => void;
}

/** Lista com cadastro, edição e exclusão de itens que têm só o nome. */
export function RegistryManager({ api, noun, enabled, onChanged }: RegistryManagerProps) {
  const { items, loading, refresh } = useRegistry(api, enabled);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<RegistryItem | null>(null);
  const [saving, setSaving] = useState(false);

  function reset() { setName(''); setEditing(null); }

  async function save() {
    const value = name.trim();
    if (!value) return;
    setSaving(true);
    try {
      if (editing) await api.update(editing.id, value); else await api.create(value);
      notify({ severity: 'success', summary: editing ? `Alterado` : `Cadastrado`, detail: value });
      reset();
      await refresh();
      onChanged();
    } catch { /* o interceptor já mostrou o erro */ } finally { setSaving(false); }
  }

  function remove(item: RegistryItem) {
    confirmDialog({
      message: `Excluir ${noun} "${item.name}"?`, header: 'Confirmar exclusão', icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Excluir', rejectLabel: 'Cancelar', acceptClassName: 'p-button-danger',
      accept: async () => {
        try {
          await api.remove(item.id);
          notify({ severity: 'info', summary: 'Excluído', detail: item.name });
          if (editing?.id === item.id) reset();
          await refresh();
          onChanged();
        } catch { /* o interceptor já mostrou o erro */ }
      },
    });
  }

  return (
    <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <label htmlFor={`reg-${noun}`}>{editing ? `Editar ${noun}` : `Novo ${noun}`}</label>
        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
          <InputText id={`reg-${noun}`} value={name} maxLength={120} placeholder="Nome" style={{ flex: 1, minWidth: 0 }}
            onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} />
          <Button label={editing ? 'Salvar' : 'Adicionar'} loading={saving} disabled={!name.trim()}
            style={{ whiteSpace: 'nowrap', width: 'auto', flexShrink: 0 }} onClick={save} />
          {editing && <Button icon="pi pi-times" text rounded aria-label="Cancelar edição" style={{ width: 'auto' }} onClick={reset} />}
        </div>
      </div>
      {loading ? (
        <small style={{ color: 'var(--color-text-soft)' }}>Carregando…</small>
      ) : items.length === 0 ? (
        <small style={{ color: 'var(--color-text-soft)' }}>Nenhum {noun}. Cadastre o primeiro.</small>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {items.map((item) => (
            <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 4, minHeight: 44 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
                <small style={{ color: 'var(--color-text-soft)' }}>
                  {item.inUse === 0 ? 'Sem títulos' : `${item.inUse} título(s)`}
                </small>
              </div>
              <Button icon="pi pi-pencil" text rounded aria-label={`Editar ${item.name}`} style={{ width: 'auto' }}
                onClick={() => { setEditing(item); setName(item.name); }} />
              <Button icon="pi pi-trash" text rounded severity="danger" style={{ width: 'auto' }}
                disabled={item.inUse > 0} aria-label={`Excluir ${item.name}`}
                tooltip={item.inUse > 0 ? 'Em uso por títulos' : undefined} tooltipOptions={{ showOnDisabled: true }}
                onClick={() => remove(item)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
