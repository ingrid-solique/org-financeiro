import { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { createCategory } from '../api/categories';
import { notify } from './ToastHost';
import type { Category } from '../types';

const COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#3b82f6', '#64748b',
];

interface CategoryQuickAddProps {
  visible: boolean;
  onHide: () => void;
  onCreated: (category: Category) => void;
}

export function CategoryQuickAdd({ visible, onHide, onCreated }: CategoryQuickAddProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [saving, setSaving] = useState(false);

  function reset() {
    setName('');
    setColor(COLORS[0]);
  }

  async function submit() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const created = await createCategory(name.trim(), color);
      notify({ severity: 'success', summary: 'Categoria criada', detail: created.name });
      onCreated(created);
      reset();
      onHide();
    } catch {
      /* interceptor já notificou */
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      header="Nova categoria"
      visible={visible}
      onHide={() => { reset(); onHide(); }}
      style={{ width: 'min(360px, 94vw)' }}
      modal
      footer={
        <>
          <Button label="Cancelar" text onClick={() => { reset(); onHide(); }} />
          <Button label="Criar" loading={saving} disabled={!name.trim()} onClick={submit} />
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <label htmlFor="cat-name">Nome</label>
        <InputText
          id="cat-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Moradia"
          autoFocus
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />

        <label>Cor</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {COLORS.map((c) => (
            <button
              key={c}
              aria-label={`Cor ${c}`}
              onClick={() => setColor(c)}
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: c,
                border: color === c ? '3px solid #1f2430' : '2px solid transparent',
                cursor: 'pointer',
                padding: 0,
                outline: color === c ? `2px solid ${c}` : 'none',
                outlineOffset: 2,
              }}
            />
          ))}
        </div>

        {name.trim() && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
            <span
              style={{
                display: 'inline-block',
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: color,
              }}
            />
            <span style={{ fontSize: 13, color: 'var(--color-text-soft)' }}>
              Prévia: <strong style={{ color: 'var(--color-text)' }}>{name.trim()}</strong>
            </span>
          </div>
        )}
      </div>
    </Dialog>
  );
}
