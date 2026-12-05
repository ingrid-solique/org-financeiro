import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import type { Category, FixedExpenseDefinition } from '../../types';

interface FixedExpenseDialogProps {
  visible: boolean;
  categories: Category[];
  editing: FixedExpenseDefinition | null;
  onHide: () => void;
  onSave: (payload: {
    description: string;
    amount: number;
    dueDay: number;
    categoryId: number | null;
    active: boolean;
  }) => Promise<void>;
}

export function FixedExpenseDialog({
  visible,
  categories,
  editing,
  onHide,
  onSave,
}: FixedExpenseDialogProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | null>(0);
  const [dueDay, setDueDay] = useState<number | null>(5);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setDescription(editing?.description ?? '');
      setAmount(editing?.amount ?? 0);
      setDueDay(editing?.dueDay ?? 5);
      setCategoryId(editing?.categoryId ?? null);
    }
  }, [visible, editing]);

  async function submit() {
    if (!description.trim() || !amount || !dueDay) return;
    setSaving(true);
    try {
      await onSave({
        description: description.trim(),
        amount,
        dueDay,
        categoryId,
        active: editing ? editing.active : true,
      });
      onHide();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      header={editing ? 'Editar despesa fixa' : 'Nova despesa fixa'}
      visible={visible}
      onHide={onHide}
      style={{ width: 'min(440px, 94vw)' }}
      modal
      footer={
        <>
          <Button label="Cancelar" text onClick={onHide} />
          <Button label="Salvar" loading={saving} onClick={submit} />
        </>
      }
    >
      <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <label htmlFor="fe-desc">Descrição</label>
        <InputText
          id="fe-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ex: Aluguel"
        />
        <label htmlFor="fe-amount">Valor (R$)</label>
        <InputNumber
          id="fe-amount"
          value={amount}
          onValueChange={(e) => setAmount(e.value as number | null)}
          mode="currency"
          currency="BRL"
          locale="pt-BR"
          min={0.01}
        />
        <label htmlFor="fe-day">Dia do vencimento</label>
        <InputNumber
          id="fe-day"
          value={dueDay}
          onValueChange={(e) => setDueDay(e.value as number | null)}
          min={1}
          max={28}
          useGrouping={false}
        />
        <label htmlFor="fe-cat">Categoria</label>
        <Dropdown
          id="fe-cat"
          value={categoryId}
          options={categories}
          onChange={(e) => setCategoryId(e.value)}
          optionLabel="name"
          optionValue="id"
          placeholder="Selecione (opcional)"
          showClear
        />
      </div>
    </Dialog>
  );
}
