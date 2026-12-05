import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { ExpenseTypeSelector } from './ExpenseTypeSelector';
import { ExpenseTypeFields } from './ExpenseTypeFields';
import { CategoryField } from '../CategoryField';
import { PaymentMonthField } from '../PaymentMonthField';
import { shiftMonth } from '../../utils/format';
import type { Category, CreateExpensePayload, ExpenseType, Settings } from '../../types';

interface ExpenseDialogProps {
  visible: boolean;
  categories: Category[];
  settings: Settings | null;
  onHide: () => void;
  onSave: (payload: CreateExpensePayload) => Promise<void>;
}

function toIso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function calcPayment(date: Date, closingDay: number) {
  const base = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  return date.getDate() <= closingDay ? shiftMonth(base, 1) : shiftMonth(base, 2);
}

export function ExpenseDialog({ visible, categories, settings, onHide, onSave }: ExpenseDialogProps) {
  const [type, setType] = useState<ExpenseType>('UNIQUE');
  const [date, setDate] = useState<Date>(new Date());
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [dueDay, setDueDay] = useState<number | null>(5);
  const [installments, setInstallments] = useState<number | null>(2);
  const [equalInstallments, setEqualInstallments] = useState(true);
  const [installmentValues, setInstallmentValues] = useState<number[]>([]);
  const [paymentMonth, setPaymentMonth] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) setPaymentMonth(calcPayment(date, settings?.invoiceClosingDay ?? 25));
  }, [date, settings, visible]);

  useEffect(() => {
    if (!visible) return;
    setType('UNIQUE'); setDate(new Date()); setDescription(''); setAmount(null);
    setCategoryId(null); setNotes(''); setDueDay(5); setInstallments(2);
    setEqualInstallments(true); setInstallmentValues([]);
  }, [visible]);

  const closingDay = settings?.invoiceClosingDay ?? 25;
  const canSubmit = !!description.trim() && !!amount
    && (type === 'FIXED' || !!paymentMonth)
    && (type !== 'FIXED' || !!dueDay)
    && (type !== 'INSTALLMENT' || (!!installments && installments >= 2));

  async function submit() {
    if (!canSubmit || !amount) return;
    setSaving(true);
    try {
      await onSave({
        type,
        description: description.trim(),
        amount,
        date: toIso(date),
        categoryId,
        notes: notes.trim() || null,
        dueDay: type === 'FIXED' ? dueDay : null,
        installments: type === 'INSTALLMENT' ? installments : null,
        equalInstallments,
        installmentValues: type === 'INSTALLMENT' && !equalInstallments ? installmentValues : null,
        paymentMonth: type !== 'FIXED' ? (paymentMonth || null) : null,
      });
      onHide();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      header="Nova despesa"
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
        <ExpenseTypeSelector value={type} onChange={setType} />

        <div>
          <label htmlFor="ed-desc">Descrição</label>
          <InputText
            id="ed-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Supermercado"
            style={{ marginTop: 4 }}
          />
        </div>

        <ExpenseTypeFields
          type={type}
          amount={amount} onAmountChange={setAmount}
          date={date} onDateChange={setDate}
          dueDay={dueDay} onDueDayChange={setDueDay}
          installments={installments} onInstallmentsChange={setInstallments}
          equalInstallments={equalInstallments} onEqualChange={setEqualInstallments}
          installmentValues={installmentValues} onValuesChange={setInstallmentValues}
        />

        <CategoryField id="ed-cat" categories={categories} value={categoryId} onChange={setCategoryId} />

        {type !== 'FIXED' && (
          <PaymentMonthField
            id="ed-pay"
            label={`Mês de pagamento${type === 'INSTALLMENT' ? ' (1ª parcela)' : ''}`}
            closingDay={closingDay}
            value={paymentMonth}
            onChange={setPaymentMonth}
          />
        )}

        <div>
          <label htmlFor="ed-notes">Observações (opcional)</label>
          <InputText
            id="ed-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            style={{ marginTop: 4 }}
          />
        </div>
      </div>
    </Dialog>
  );
}
