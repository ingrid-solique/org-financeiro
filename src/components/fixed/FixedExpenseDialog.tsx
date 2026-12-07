import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { CardField } from '../CardField';
import { CategoryField } from '../CategoryField';
import { PaymentMethodField } from '../PaymentMethodField';
import { METHODS_BY_TYPE } from '../../utils/paymentMethods';
import { defaultCard } from '../../utils/cards';
import type { Category, CreditCard, FixedExpenseDefinition, PaymentMethod } from '../../types';

interface FixedExpenseDialogProps {
  visible: boolean;
  categories: Category[];
  cards: CreditCard[];
  editing: FixedExpenseDefinition | null;
  onHide: () => void;
  onSave: (payload: {
    description: string;
    amount: number;
    dueDay: number;
    categoryId: number | null;
    active: boolean;
    paymentMethod: PaymentMethod;
    cardId: number | null;
  }) => Promise<void>;
}

const FIELD = { marginTop: 4 } as const;

/** Edição da despesa fixa. Trocar a forma vale para as ocorrências pendentes do mês atual em diante. */
export function FixedExpenseDialog({ visible, categories, cards, editing, onHide, onSave }: FixedExpenseDialogProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | null>(0);
  const [dueDay, setDueDay] = useState<number | null>(5);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('PIX');
  const [cardId, setCardId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setDescription(editing?.description ?? '');
    setAmount(editing?.amount ?? 0);
    setDueDay(editing?.dueDay ?? 5);
    setCategoryId(editing?.categoryId ?? null);
    setMethod(editing?.paymentMethod ?? 'PIX');
    setCardId(editing?.cardId ?? defaultCard(cards)?.id ?? null);
  }, [visible, editing, cards]);

  async function submit() {
    if (!description.trim() || !amount || !dueDay) return;
    setSaving(true);
    try {
      await onSave({
        description: description.trim(), amount, dueDay, categoryId,
        active: editing ? editing.active : true, paymentMethod: method,
        cardId: method === 'CREDIT_CARD' ? cardId : null,
      });
      onHide();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog header={editing ? 'Editar despesa fixa' : 'Nova despesa fixa'} visible={visible} onHide={onHide}
      style={{ width: 'min(440px, 94vw)' }} modal
      footer={<>
        <Button label="Cancelar" text onClick={onHide} />
        <Button label="Salvar" loading={saving} disabled={!description.trim() || !amount || !dueDay} onClick={submit} />
      </>}>
      <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label htmlFor="fe-desc">Descrição</label>
          <InputText id="fe-desc" value={description} placeholder="Ex: Aluguel" style={FIELD}
            onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <label htmlFor="fe-amount">Valor (R$)</label>
          <InputNumber id="fe-amount" value={amount} mode="currency" currency="BRL" locale="pt-BR" min={0.01}
            style={FIELD} onValueChange={(e) => setAmount(e.value as number | null)} />
        </div>
        <div>
          <label htmlFor="fe-day">{method === 'CREDIT_CARD' ? 'Dia da cobrança no cartão' : 'Dia do vencimento'}</label>
          <InputNumber id="fe-day" value={dueDay} min={1} max={28} useGrouping={false} style={{ ...FIELD, maxWidth: 100 }}
            onValueChange={(e) => setDueDay(e.value as number | null)} />
        </div>
        <PaymentMethodField id="fe-method" value={method} options={METHODS_BY_TYPE.FIXED} onChange={setMethod} />
        {method === 'CREDIT_CARD' && <CardField id="fe-card" cards={cards} value={cardId} onChange={setCardId} />}
        {method === 'CREDIT_CARD' && (
          <small style={{ color: 'var(--color-text-soft)', marginTop: -6 }}>
            No cartão, cada mês entra na fatura e é pago junto com ela.
          </small>
        )}
        <CategoryField id="fe-cat" categories={categories} value={categoryId} onChange={setCategoryId} />
      </div>
    </Dialog>
  );
}
