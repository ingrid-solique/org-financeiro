import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { DateField } from '../DateField';
import { Button } from 'primereact/button';
import { CardField } from '../CardField';
import { CategoryField } from '../CategoryField';
import { PaymentMethodField } from '../PaymentMethodField';
import { PaymentMonthField } from '../PaymentMonthField';
import { fromIsoDate, toIsoDate } from '../../utils/format';
import { closingDayOf, defaultCard, invoiceMonthOf } from '../../utils/cards';
import type { Category, CreateVariableExpensePayload, CreditCard, PaymentMethod, VariableExpense } from '../../types';

interface VariableExpenseDialogProps {
  visible: boolean;
  editing: VariableExpense | null;
  categories: Category[];
  cards: CreditCard[];
  onHide: () => void;
  onSave: (payload: CreateVariableExpensePayload) => Promise<void>;
}

const ALL_METHODS: PaymentMethod[] = ['PIX', 'CASH', 'CREDIT_CARD', 'STORE_CREDIT'];
const FIELD = { marginTop: 4 } as const;

/** Edição de compra ou parcela: no cartão ajusta o mês da fatura; fora dele, o vencimento. */
export function VariableExpenseDialog({ visible, editing, categories, cards, onHide, onSave }: VariableExpenseDialogProps) {
  const [date, setDate] = useState<Date>(new Date());
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [installmentInfo, setInstallmentInfo] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('CREDIT_CARD');
  const [dueDate, setDueDate] = useState<Date>(new Date());
  const [paymentMonth, setPaymentMonth] = useState('');
  const [saving, setSaving] = useState(false);
  const [cardId, setCardId] = useState<number | null>(null);
  const closingDay = closingDayOf(cards, cardId);

  useEffect(() => {
    if (!visible || !editing) return;
    setDate(fromIsoDate(editing.date));
    setDescription(editing.description);
    setAmount(editing.amount);
    setCategoryId(editing.categoryId);
    setInstallmentInfo(editing.installmentInfo ?? '');
    setMethod(editing.paymentMethod);
    setDueDate(fromIsoDate(editing.dueDate ?? editing.date));
    setPaymentMonth(editing.paymentMonth);
    setCardId(editing.cardId ?? defaultCard(cards)?.id ?? null);
  }, [visible, editing, cards]);

  function changeMethod(next: PaymentMethod) {
    // ao passar para o cartão, a fatura volta a ser calculada pela data da compra
    if (next === 'CREDIT_CARD' && method !== 'CREDIT_CARD') setPaymentMonth(invoiceMonthOf(date, closingDay));
    setMethod(next);
  }

  function changeCard(next: number) {
    // trocar de cartão recalcula a fatura pelo fechamento do novo cartão
    if (next !== cardId) setPaymentMonth(invoiceMonthOf(date, closingDayOf(cards, next)));
    setCardId(next);
  }

  const isCard = method === 'CREDIT_CARD';
  const canSubmit = !!description.trim() && !!amount && (!isCard || !!paymentMonth);

  async function submit() {
    if (!canSubmit || !amount) return;
    setSaving(true);
    try {
      await onSave({
        date: toIsoDate(date), description: description.trim(), amount, categoryId,
        installmentInfo: installmentInfo.trim() || null,
        paymentMonth: isCard ? paymentMonth : null,
        notes: editing?.notes ?? null,
        paymentMethod: method,
        dueDate: isCard ? null : toIsoDate(dueDate),
        cardId: isCard ? cardId : null,
      });
      onHide();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog header="Editar despesa" visible={visible} onHide={onHide} style={{ width: 'min(460px, 94vw)' }} modal
      footer={<>
        <Button label="Cancelar" text onClick={onHide} />
        <Button label="Salvar" loading={saving} disabled={!canSubmit} onClick={submit} />
      </>}>
      <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label htmlFor="ve-desc">Descrição</label>
          <InputText id="ve-desc" value={description} style={FIELD} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <label htmlFor="ve-amount">Valor (R$)</label>
          <InputNumber id="ve-amount" value={amount} mode="currency" currency="BRL" locale="pt-BR" style={FIELD}
            min={editing && editing.amount < 0 ? undefined : 0.01}
            onValueChange={(e) => setAmount(e.value as number | null)} />
        </div>
        <PaymentMethodField id="ve-method" value={method} options={ALL_METHODS} onChange={changeMethod} />
        <div>
          <label htmlFor="ve-date">Data da compra</label>
          <DateField id="ve-date" value={date} style={FIELD} onChange={(d) => d && setDate(d)} />
        </div>
        {isCard && <CardField id="ve-card" cards={cards} value={cardId} onChange={changeCard} />}
        {isCard ? (
          <PaymentMonthField id="ve-pay" label="Mês da fatura" closingDay={closingDay}
            value={paymentMonth} onChange={setPaymentMonth} />
        ) : (
          <div>
            <label htmlFor="ve-due">Vencimento</label>
            <DateField id="ve-due" value={dueDate} style={FIELD} onChange={(d) => d && setDueDate(d)} />
          </div>
        )}
        <CategoryField id="ve-cat" categories={categories} value={categoryId} onChange={setCategoryId} />
        <div>
          <label htmlFor="ve-installment">Parcela (opcional)</label>
          <InputText id="ve-installment" value={installmentInfo} placeholder="Ex: 2/12" style={{ ...FIELD, maxWidth: 120 }}
            onChange={(e) => setInstallmentInfo(e.target.value)} />
        </div>
      </div>
    </Dialog>
  );
}
