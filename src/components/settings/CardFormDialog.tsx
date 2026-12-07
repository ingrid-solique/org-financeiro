import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Checkbox } from 'primereact/checkbox';
import { Button } from 'primereact/button';
import { CATEGORY_COLORS, ColorPicker } from '../ColorPicker';
import type { CardValues, CreditCard, RegistryItem } from '../../types';

interface CardFormDialogProps {
  visible: boolean;
  editing: CreditCard | null;
  holders: RegistryItem[];
  onHide: () => void;
  onSave: (values: CardValues) => Promise<void>;
}

const FIELD = { marginTop: 4 } as const;
const SOFT = { color: 'var(--color-text-soft)' } as const;

/** Criar ou editar um cartão: nome, titular, fechamento, vencimento e cor. */
export function CardFormDialog({ visible, editing, holders, onHide, onSave }: CardFormDialogProps) {
  const [name, setName] = useState('');
  const [holderId, setHolderId] = useState<number | null>(null);
  const [closingDay, setClosingDay] = useState<number | null>(1);
  const [dueDay, setDueDay] = useState<number | null>(8);
  const [color, setColor] = useState(CATEGORY_COLORS[0]);
  const [defaultCard, setDefaultCard] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setName(editing?.name ?? '');
    setHolderId(editing?.holderId ?? null);
    setClosingDay(editing?.closingDay ?? 1);
    setDueDay(editing?.dueDay ?? 8);
    setColor(editing?.color ?? CATEGORY_COLORS[0]);
    setDefaultCard(editing?.defaultCard ?? false);
  }, [visible, editing]);

  const canSave = !!name.trim() && !!closingDay && !!dueDay && !saving;

  async function submit() {
    if (!canSave || !closingDay || !dueDay) return;
    setSaving(true);
    try {
      await onSave({ name: name.trim(), holderId, closingDay, dueDay, color, defaultCard });
      onHide();
    } catch { /* o interceptor já mostrou o erro */ } finally { setSaving(false); }
  }

  return (
    <Dialog header={editing ? `Editar ${editing.name}` : 'Novo cartão'} visible={visible} onHide={onHide}
      style={{ width: 'min(440px, 94vw)' }} modal
      footer={<>
        <Button label="Cancelar" text onClick={onHide} />
        <Button label="Salvar" loading={saving} disabled={!canSave} onClick={submit} />
      </>}>
      <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label htmlFor="cc-name">Nome</label>
          <InputText id="cc-name" value={name} maxLength={60} placeholder="Ex: Nubank Esposo" style={FIELD}
            onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="cc-holder">Titular (opcional)</label>
          <Dropdown inputId="cc-holder" value={holderId} options={holders} optionLabel="name" optionValue="id"
            showClear placeholder="Sem titular" style={FIELD} emptyMessage="Cadastre titulares em Titulares"
            onChange={(e) => setHolderId((e.value as number | null) ?? null)} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label htmlFor="cc-closing">Dia de fechamento</label>
            <InputNumber id="cc-closing" value={closingDay} min={1} max={28} useGrouping={false} style={FIELD}
              onValueChange={(e) => setClosingDay(e.value as number | null)} />
          </div>
          <div>
            <label htmlFor="cc-due">Dia de vencimento</label>
            <InputNumber id="cc-due" value={dueDay} min={1} max={28} useGrouping={false} style={FIELD}
              onValueChange={(e) => setDueDay(e.value as number | null)} />
          </div>
        </div>
        <small style={{ ...SOFT, marginTop: -6 }}>
          Compras até o fechamento entram na fatura que vence no mês seguinte.
          Mudar o fechamento vale para compras novas.
        </small>
        <div>
          <label style={{ display: 'block', marginBottom: 8 }}>Cor</label>
          <ColorPicker value={color} onChange={setColor} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44 }}>
          <Checkbox inputId="cc-default" checked={defaultCard} disabled={editing?.defaultCard}
            onChange={(e) => setDefaultCard(!!e.checked)} />
          <label htmlFor="cc-default">Cartão padrão (já vem escolhido nas compras e na importação)</label>
        </div>
      </div>
    </Dialog>
  );
}
