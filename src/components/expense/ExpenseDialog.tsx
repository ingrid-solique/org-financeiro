import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { ExpenseTypeSelector } from './ExpenseTypeSelector';
import { ExpenseTypeFields } from './ExpenseTypeFields';
import { PaymentFields } from './PaymentFields';
import { CategoryField } from '../CategoryField';
import { PaymentMethodField } from '../PaymentMethodField';
import { CardField } from '../CardField';
import { toIsoDate } from '../../utils/format';
import { closingDayOf, defaultCard, invoiceMonthOf } from '../../utils/cards';
import { METHODS_BY_TYPE, methodFor } from '../../utils/paymentMethods';
import type { Category, CreateExpensePayload, CreditCard, ExpenseType, PaymentMethod } from '../../types';

interface ExpenseDialogProps {
  visible: boolean;
  categories: Category[];
  cards: CreditCard[];
  onHide: () => void;
  onSave: (payload: CreateExpensePayload) => Promise<void>;
}

function nextMonth(date: Date) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + 1);
  return d;
}

export function ExpenseDialog({ visible, categories, cards, onHide, onSave }: ExpenseDialogProps) {
  const [type, setType] = useState<ExpenseType>('UNIQUE');
  const [method, setMethod] = useState<PaymentMethod>('PIX');
  const [date, setDate] = useState<Date>(new Date());
  const [paid, setPaid] = useState(true);
  const [firstDue, setFirstDue] = useState<Date>(nextMonth(new Date()));
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [dueDay, setDueDay] = useState<number | null>(5);
  const [installments, setInstallments] = useState<number | null>(2);
  const [equalInstallments, setEqualInstallments] = useState(true);
  const [installmentValues, setInstallmentValues] = useState<number[]>([]);
  const [paymentMonth, setPaymentMonth] = useState('');
  const [cardId, setCardId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const closingDay = closingDayOf(cards, cardId);

  useEffect(() => {
    if (visible) setPaymentMonth(invoiceMonthOf(date, closingDay));
  }, [date, closingDay, visible]);

  useEffect(() => {
    if (!visible) return;
    const today = new Date();
    setType('UNIQUE'); setMethod('PIX'); setDate(today); setPaid(true); setFirstDue(nextMonth(today));
    setDescription(''); setAmount(null); setCategoryId(null); setNotes(''); setDueDay(5);
    setInstallments(2); setEqualInstallments(true); setInstallmentValues([]);
    setCardId(defaultCard(cards)?.id ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  function changeType(next: ExpenseType) {
    setType(next);
    setMethod((current) => methodFor(next, current));
  }

  function changeDate(next: Date) {
    setDate(next);
    if (firstDue < next) setFirstDue(nextMonth(next));
  }

  const isCard = method === 'CREDIT_CARD';
  const canSubmit = !!description.trim() && !!amount
    && (type !== 'FIXED' || !!dueDay)
    && (type !== 'INSTALLMENT' || (!!installments && installments >= 2))
    && (!isCard || type === 'FIXED' || !!paymentMonth);

  async function submit() {
    if (!canSubmit || !amount) return;
    setSaving(true);
    try {
      await onSave({
        type, description: description.trim(), amount, date: toIsoDate(date), categoryId,
        notes: notes.trim() || null,
        dueDay: type === 'FIXED' ? dueDay : null,
        installments: type === 'INSTALLMENT' ? installments : null,
        equalInstallments,
        installmentValues: type === 'INSTALLMENT' && !equalInstallments ? installmentValues : null,
        paymentMonth: isCard && type !== 'FIXED' ? paymentMonth || null : null,
        paymentMethod: method,
        firstDueDate: method === 'STORE_CREDIT' ? toIsoDate(firstDue) : null,
        paid: type === 'UNIQUE' && !isCard && paid && date <= new Date(),
        cardId: isCard ? cardId : null,
      });
      onHide();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog header="Nova despesa" visible={visible} onHide={onHide} style={{ width: 'min(480px, 96vw)' }} modal
      footer={<>
        <Button label="Cancelar" text onClick={onHide} />
        <Button label="Salvar" loading={saving} disabled={!canSubmit} onClick={submit} />
      </>}>
      <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <ExpenseTypeSelector value={type} onChange={changeType} />
        <div>
          <label htmlFor="ed-desc">Descrição</label>
          <InputText id="ed-desc" value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Supermercado" style={{ marginTop: 4 }} />
        </div>
        <PaymentMethodField id="ed-method" value={method} options={METHODS_BY_TYPE[type]} onChange={setMethod} />
        {isCard && cards.length > 0 && <CardField id="ed-card" cards={cards} value={cardId} onChange={setCardId} />}
        <ExpenseTypeFields
          type={type}
          amount={amount} onAmountChange={setAmount}
          dueDay={dueDay} onDueDayChange={setDueDay}
          installments={installments} onInstallmentsChange={setInstallments}
          equalInstallments={equalInstallments} onEqualChange={setEqualInstallments}
          installmentValues={installmentValues} onValuesChange={setInstallmentValues}
        />
        <PaymentFields type={type} method={method} date={date} onDateChange={changeDate}
          paid={paid} onPaidChange={setPaid} firstDue={firstDue} onFirstDueChange={setFirstDue}
          paymentMonth={paymentMonth} onPaymentMonthChange={setPaymentMonth} closingDay={closingDay} />
        <CategoryField id="ed-cat" categories={categories} value={categoryId} onChange={setCategoryId} />
        <div>
          <label htmlFor="ed-notes">Observações (opcional)</label>
          <InputText id="ed-notes" value={notes} onChange={(e) => setNotes(e.target.value)} style={{ marginTop: 4 }} />
        </div>
      </div>
    </Dialog>
  );
}
