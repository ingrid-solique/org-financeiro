import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { DateField } from '../DateField';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { MonthlySuggestionBox } from './MonthlySuggestionBox';
import { fromIsoDate, money, toIsoDate } from '../../utils/format';
import { suggestMonthly } from '../../utils/goals';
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
  // ao vivo: o que falta (alvo menos o que a meta já tem, na edição) dividido pelos aportes até o prazo
  const already = editing?.currentAmount ?? 0;
  const suggestion = amount && date ? suggestMonthly(amount - already, toIsoDate(date)) : null;
  const pastDate = !!date && !!amount && amount > already && !suggestion;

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
          <DateField id="goal-date" value={date} style={FIELD} minDate={editing ? undefined : new Date()}
            onChange={(d) => d && setDate(d)} />
        </div>
        {suggestion && <MonthlySuggestionBox suggestion={suggestion} />}
        {editing && amount && amount <= already && (
          <small style={{ color: 'var(--color-in)' }}>Com o saldo atual ({money(already)}) a meta já está atingida.</small>
        )}
        {pastDate && <small style={{ color: 'var(--color-out)' }}>Escolha um prazo a partir de hoje.</small>}
        {!amount || !date ? (
          <small style={{ color: 'var(--color-text-soft)' }}>Informe o valor e o prazo para ver o aporte mensal sugerido.</small>
        ) : null}
      </div>
    </Dialog>
  );
}
