import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { SelectButton } from 'primereact/selectbutton';
import { Button } from 'primereact/button';
import { IncomeTypeFields } from './IncomeTypeFields';
import { currentMonth, fromIsoDate, toIsoDate } from '../../utils/format';
import type { IncomeFormValues, IncomeItem, IncomeType } from '../../types';

const TYPE_OPTIONS = [
  { label: 'Única', value: 'UNIQUE' },
  { label: 'Recorrente', value: 'RECURRING' },
];

interface IncomeDialogProps {
  visible: boolean;
  editing: IncomeItem | null;
  onHide: () => void;
  onSave: (values: IncomeFormValues) => Promise<void>;
}

export function IncomeDialog({ visible, editing, onHide, onSave }: IncomeDialogProps) {
  const [type, setType] = useState<IncomeType>('UNIQUE');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [date, setDate] = useState(new Date());
  const [received, setReceived] = useState(true);
  const [dayOfMonth, setDayOfMonth] = useState<number | null>(5);
  const [startMonth, setStartMonth] = useState(currentMonth());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setType(editing?.recurringId ? 'RECURRING' : 'UNIQUE');
    setDescription(editing?.description ?? '');
    setAmount(editing?.amount ?? null);
    setDate(editing ? fromIsoDate(editing.date) : new Date());
    setReceived(true);
    setDayOfMonth(editing ? Number(editing.date.slice(8, 10)) : 5);
    setStartMonth(currentMonth());
  }, [visible, editing]);

  const canReceive = toIsoDate(date) <= toIsoDate(new Date());
  const canSubmit = !!description.trim() && !!amount
    && (type === 'UNIQUE' || (!!dayOfMonth && (!!editing || !!startMonth)));

  async function submit() {
    if (!canSubmit || !amount) return;
    setSaving(true);
    try {
      await onSave({
        type,
        description: description.trim(),
        amount,
        date: type === 'UNIQUE' ? toIsoDate(date) : null,
        received: type === 'UNIQUE' && received && canReceive,
        dayOfMonth: type === 'RECURRING' ? dayOfMonth : null,
        startMonth: type === 'RECURRING' && !editing ? startMonth : null,
      });
      onHide();
    } catch {
      /* o interceptor já mostrou o erro; mantém o formulário aberto */
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      header={editing ? 'Editar receita' : 'Nova receita'}
      visible={visible}
      onHide={onHide}
      style={{ width: 'min(480px, 96vw)' }}
      modal
      footer={
        <>
          <Button label="Cancelar" text onClick={onHide} />
          <Button label="Salvar" loading={saving} disabled={!canSubmit} onClick={submit} />
        </>
      }
    >
      <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {!editing && (
          <SelectButton value={type} options={TYPE_OPTIONS} aria-label="Tipo de receita"
            onChange={(e) => e.value && setType(e.value as IncomeType)} />
        )}

        <div>
          <label htmlFor="inc-desc">Descrição</label>
          <InputText id="inc-desc" value={description} placeholder="Ex: Salário"
            onChange={(e) => setDescription(e.target.value)} style={{ marginTop: 4 }} />
        </div>

        <div>
          <label htmlFor="inc-amount">Valor (R$)</label>
          <InputNumber id="inc-amount" value={amount} mode="currency" currency="BRL" locale="pt-BR" min={0.01}
            onValueChange={(e) => setAmount(e.value as number | null)} style={{ marginTop: 4 }} />
        </div>

        <IncomeTypeFields type={type} editing={!!editing} date={date} onDateChange={setDate}
          received={received} canReceive={canReceive} onReceivedChange={setReceived}
          dayOfMonth={dayOfMonth} onDayChange={setDayOfMonth}
          startMonth={startMonth} onStartMonthChange={setStartMonth} />
      </div>
    </Dialog>
  );
}
