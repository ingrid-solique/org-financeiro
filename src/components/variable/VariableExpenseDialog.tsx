import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Button } from 'primereact/button';
import { CategoryQuickAdd } from '../CategoryQuickAdd';
import { sortCategories } from '../../utils/categories';
import { PaymentMonthField } from '../PaymentMonthField';
import { shiftMonth } from '../../utils/format';
import type { Category, Settings, VariableExpense } from '../../types';

interface VariableExpenseDialogProps {
  visible: boolean;
  editing: VariableExpense | null;
  categories: Category[];
  settings: Settings | null;
  onHide: () => void;
  onSave: (payload: {
    date: string;
    description: string;
    amount: number;
    categoryId: number | null;
    installmentInfo: string | null;
    paymentMonth: string | null;
    notes: string | null;
  }) => Promise<void>;
}

function toIso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function calcPaymentMonth(date: Date, closingDay: number): string {
  const day = date.getDate();
  const base = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  return day <= closingDay ? shiftMonth(base, 1) : shiftMonth(base, 2);
}

export function VariableExpenseDialog({
  visible, editing, categories, settings, onHide, onSave,
}: VariableExpenseDialogProps) {
  const [date, setDate] = useState<Date>(new Date());
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [installmentInfo, setInstallmentInfo] = useState('');
  const [paymentMonth, setPaymentMonth] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [localCategories, setLocalCategories] = useState<Category[]>(categories);
  const [quickAddVisible, setQuickAddVisible] = useState(false);

  useEffect(() => { setLocalCategories(categories); }, [categories]);

  // Recalcula paymentMonth ao mudar a data (só se não estiver editando)
  useEffect(() => {
    if (!editing && settings) {
      setPaymentMonth(calcPaymentMonth(date, settings.invoiceClosingDay));
    }
  }, [date, settings, editing]);

  useEffect(() => {
    if (!visible) return;
    if (editing) {
      const [y, m, d] = editing.date.split('-').map(Number);
      setDate(new Date(y, m - 1, d));
      setDescription(editing.description);
      setAmount(editing.amount);
      setCategoryId(editing.categoryId);
      setInstallmentInfo(editing.installmentInfo ?? '');
      setPaymentMonth(editing.paymentMonth);
      setNotes(editing.notes ?? '');
    } else {
      setDate(new Date());
      setDescription('');
      setAmount(null);
      setCategoryId(null);
      setInstallmentInfo('');
      setNotes('');
      if (settings) setPaymentMonth(calcPaymentMonth(new Date(), settings.invoiceClosingDay));
    }
  }, [visible, editing, settings]);

  async function submit() {
    if (!description.trim() || !amount || !date) return;
    setSaving(true);
    try {
      await onSave({
        date: toIso(date),
        description: description.trim(),
        amount,
        categoryId,
        installmentInfo: installmentInfo.trim() || null,
        paymentMonth: paymentMonth || null,
        notes: notes.trim() || null,
      });
      onHide();
    } finally {
      setSaving(false);
    }
  }

  const closingDay = settings?.invoiceClosingDay ?? 25;

  return (
    <>
      <Dialog
        header={editing ? 'Editar despesa variável' : 'Nova despesa variável'}
        visible={visible}
        onHide={onHide}
        style={{ width: 'min(460px, 94vw)' }}
        modal
        footer={
          <>
            <Button label="Cancelar" text onClick={onHide} />
            <Button label="Salvar" loading={saving} disabled={!description.trim() || !amount || !paymentMonth} onClick={submit} />
          </>
        }
      >
        <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <label htmlFor="ve-date">Data da compra</label>
          <Calendar
            id="ve-date"
            value={date}
            onChange={(e) => e.value instanceof Date && setDate(e.value)}
            dateFormat="dd/mm/yy"
            showIcon
            maxDate={new Date()}
          />

          <label htmlFor="ve-desc">Descrição</label>
          <InputText
            id="ve-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Supermercado"
          />

          <label htmlFor="ve-amount">Valor (R$)</label>
          <InputNumber
            id="ve-amount"
            value={amount}
            onValueChange={(e) => setAmount(e.value as number | null)}
            mode="currency"
            currency="BRL"
            locale="pt-BR"
            min={editing && editing.amount < 0 ? undefined : 0.01}
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label htmlFor="ve-cat" style={{ margin: 0 }}>Categoria</label>
            <Button
              icon="pi pi-plus" text rounded size="small"
              aria-label="Criar nova categoria"
              onClick={() => setQuickAddVisible(true)}
              style={{ color: 'var(--color-primary)', padding: '2px 6px' }}
            />
          </div>
          <Dropdown
            id="ve-cat"
            value={categoryId}
            options={sortCategories(localCategories)}
            onChange={(e) => setCategoryId(e.value)}
            optionLabel="name"
            optionValue="id"
            placeholder="Selecione (opcional)"
            showClear
            itemTemplate={(cat: Category) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
                {cat.name}
              </div>
            )}
          />

          <label htmlFor="ve-installment">Parcela (opcional)</label>
          <InputText
            id="ve-installment"
            value={installmentInfo}
            onChange={(e) => setInstallmentInfo(e.target.value)}
            placeholder="Ex: 2/12"
            style={{ maxWidth: 120 }}
          />

          <PaymentMonthField
            id="ve-pay"
            label="Mês de pagamento"
            closingDay={closingDay}
            value={paymentMonth}
            onChange={setPaymentMonth}
          />
        </div>
      </Dialog>

      <CategoryQuickAdd
        visible={quickAddVisible}
        onHide={() => setQuickAddVisible(false)}
        onCreated={(cat) => { setLocalCategories((p) => [...p, cat]); setCategoryId(cat.id); }}
      />
    </>
  );
}
