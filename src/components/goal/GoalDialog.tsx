import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Calendar } from 'primereact/calendar';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { fromIsoDate, toIsoDate } from '../../utils/format';
import type { Goal, GoalValues } from '../../types';

interface GoalDialogProps {
  visible: boolean;
  editing: Goal | null;
  onHide: () => void;
  onSave: (values: GoalValues) => Promise<void>;
}

const FIELD = { marginTop: 4 } as const;

/** Nome, valor alvo e prazo. Os títulos são vinculados depois, no cartão da meta. */
export function GoalDialog({ visible, editing, onHide, onSave }: GoalDialogProps) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [date, setDate] = useState<Date | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setName(editing?.name ?? '');
    setAmount(editing?.targetAmount ?? null);
    setDate(editing ? fromIsoDate(editing.targetDate) : null);
  }, [visible, editing]);

  const canSubmit = !!name.trim() && !!amount && !!date;

  async function submit() {
    if (!canSubmit || !amount || !date) return;
    setSaving(true);
    try {
      await onSave({ name: name.trim(), targetAmount: amount, targetDate: toIsoDate(date) });
      onHide();
    } catch {
      /* o interceptor já mostrou o erro; mantém o formulário aberto */
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog header={editing ? 'Editar meta' : 'Nova meta'} visible={visible} onHide={onHide} modal
      style={{ width: 'min(460px, 96vw)' }}
      footer={<>
        <Button label="Cancelar" text onClick={onHide} />
        <Button label="Salvar" loading={saving} disabled={!canSubmit} onClick={submit} />
      </>}>
      <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label htmlFor="goal-name">Nome da meta</label>
          <InputText id="goal-name" value={name} maxLength={120} placeholder="Ex: Reserva de emergência" style={FIELD}
            onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="goal-amount">Valor alvo (R$)</label>
          <InputNumber id="goal-amount" value={amount} mode="currency" currency="BRL" locale="pt-BR" min={0.01}
            style={FIELD} onValueChange={(e) => setAmount(e.value as number | null)} />
        </div>
        <div>
          <label htmlFor="goal-date">Prazo desejado</label>
          <Calendar id="goal-date" value={date} dateFormat="dd/mm/yy" showIcon style={FIELD}
            minDate={editing ? undefined : new Date()} placeholder="dd/mm/aaaa"
            onChange={(e) => e.value instanceof Date && setDate(e.value)} />
        </div>
      </div>
    </Dialog>
  );
}
