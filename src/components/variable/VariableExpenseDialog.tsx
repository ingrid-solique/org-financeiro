import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Calendar } from 'primereact/calendar';
import { Button } from 'primereact/button';
import { CategoryField } from '../CategoryField';
import { PaymentMethodField } from '../PaymentMethodField';
import { PaymentMonthField } from '../PaymentMonthField';
import { fromIsoDate, shiftMonth, toIsoDate } from '../../utils/format';
import type { Category, CreateVariableExpensePayload, PaymentMethod, Settings, VariableExpense } from '../../types';

interface VariableExpenseDialogProps {
  visible: boolean;
  editing: VariableExpense | null;
  categories: Category[];
  settings: Settings | null;
  onHide: () => void;
  onSave: (payload: CreateVariableExpensePayload) => Promise<void>;
}

const ALL_METHODS: PaymentMethod[] = ['PIX', 'CASH', 'CREDIT_CARD', 'STORE_CREDIT'];
const FIELD = { marginTop: 4 } as const;

function calcPaymentMonth(date: Date, closingDay: number): string {
  const base = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  return date.getDate() <= closingDay ? shiftMonth(base, 1) : shiftMonth(base, 2);
}

/** Edição de compra ou parcela: no cartão ajusta o mês da fatura; fora dele, o vencimento. */
export function VariableExpenseDialog({ visible, editing, categories, settings, onHide, onSave }: VariableExpenseDialogProps) {
  const [date, setDate] = useState<Date>(new Date());
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [installmentInfo, setInstallmentInfo] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('CREDIT_CARD');
  const [dueDate, setDueDate] = useState<Date>(new Date());
  const [paymentMonth, setPaymentMonth] = useState('');
  const [saving, setSaving] = useState(false);
  const closingDay = settings?.invoiceClosingDay ?? 25;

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
  }, [visible, editing]);

  function changeMethod(next: PaymentMethod) {
    // ao passar para o cartão, a fatura volta a ser calculada pela data da compra
    if (next === 'CREDIT_CARD' && method !== 'CREDIT_CARD') setPaymentMonth(calcPaymentMonth(date, closingDay));
    setMethod(next);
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
          <Calendar id="ve-date" value={date} dateFormat="dd/mm/yy" showIcon style={FIELD}
            onChange={(e) => e.value instanceof Date && setDate(e.value)} />
        </div>
        {isCard ? (
          <PaymentMonthField id="ve-pay" label="Mês da fatura" closingDay={closingDay}
            value={paymentMonth} onChange={setPaymentMonth} />
        ) : (
          <div>
            <label htmlFor="ve-due">Vencimento</label>
            <Calendar id="ve-due" value={dueDate} dateFormat="dd/mm/yy" showIcon style={FIELD}
              onChange={(e) => e.value instanceof Date && setDueDate(e.value)} />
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
