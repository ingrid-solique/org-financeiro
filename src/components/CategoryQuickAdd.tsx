import { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { CATEGORY_COLORS, ColorPicker } from './ColorPicker';
import { createCategory } from '../api/categories';
import { notify } from './ToastHost';
import type { Category } from '../types';

interface CategoryQuickAddProps {
  visible: boolean;
  onHide: () => void;
  onCreated: (category: Category) => void;
}

/** Cria uma categoria sem sair do formulário de despesa. */
export function CategoryQuickAdd({ visible, onHide, onCreated }: CategoryQuickAddProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(CATEGORY_COLORS[0]);
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  function close() {
    setName('');
    setDescription('');
    setColor(CATEGORY_COLORS[0]);
    onHide();
  }

  async function submit() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const created = await createCategory(name.trim(), color, description.trim());
      notify({ severity: 'success', summary: 'Categoria criada', detail: created.name });
      onCreated(created);
      close();
    } catch {
      /* interceptor já notificou */
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog header="Nova categoria" visible={visible} onHide={close} style={{ width: 'min(360px, 94vw)' }} modal
      footer={<>
        <Button label="Cancelar" text onClick={close} />
        <Button label="Criar" loading={saving} disabled={!name.trim()} onClick={submit} />
      </>}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <label htmlFor="cat-name">Nome</label>
        <InputText id="cat-name" value={name} placeholder="Ex: Moradia" autoFocus
          onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
        <label htmlFor="cat-desc">Descrição (opcional)</label>
        <InputText id="cat-desc" value={description} maxLength={200} placeholder="O que entra nesta categoria"
          onChange={(e) => setDescription(e.target.value)} />
        <label>Cor</label>
        <ColorPicker value={color} onChange={setColor} />
      </div>
    </Dialog>
  );
}
