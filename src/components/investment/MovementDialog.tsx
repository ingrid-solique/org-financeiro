import { useCallback, useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { confirmDialog } from 'primereact/confirmdialog';
import { MovementStatement } from './MovementStatement';
import { notify } from '../ToastHost';
import { addMovement, deleteMovement, listMovements } from '../../api/investments';
import { formatDate, fromIsoDate, money, percent, signedMoney, toIsoDate, yieldColor } from '../../utils/format';
import { MOVEMENT_AMOUNT_LABEL, MOVEMENT_LABELS, MOVEMENT_OPTIONS, previewAfter } from '../../utils/investments';
import type { Investment, Movement, MovementValues } from '../../types';

interface MovementDialogProps {
  investment: Investment | null;
  onHide: () => void;
  /** Avisa a página para recarregar a carteira depois de uma mudança. */
  onChanged: () => Promise<void>;
}

type FormType = MovementValues['type'];

/** Lança eventos do título (aporte, resgate, saldo) e mostra o extrato. */
export function MovementDialog({ investment, onHide, onChanged }: MovementDialogProps) {
  const [type, setType] = useState<FormType>('BALANCE_UPDATE');
  const [date, setDate] = useState(new Date());
  const [amount, setAmount] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [movements, setMovements] = useState<Movement[]>([]);
  const [saving, setSaving] = useState(false);

  const loadMovements = useCallback(async (id: number) => {
    try { setMovements((await listMovements(id)).slice().reverse()); } catch { /* o interceptor já mostrou o erro */ }
  }, []);

  useEffect(() => {
    if (!investment) return;
    setType('BALANCE_UPDATE');
    setDate(new Date());
    setAmount(investment.balance);
    setNote('');
    setMovements([]);
    loadMovements(investment.id);
  }, [investment?.id, loadMovements]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!investment) return null;
  const inv = investment;
  const preview = amount !== null ? previewAfter(inv, type, amount) : null;

  async function save() {
    if (amount === null) return;
    setSaving(true);
    try {
      await addMovement(inv.id, { type, date: toIsoDate(date), amount, note: note.trim() || null });
      notify({ severity: 'success', summary: MOVEMENT_LABELS[type], detail: money(amount) });
      setNote('');
      await Promise.all([loadMovements(inv.id), onChanged()]);
    } catch { /* o interceptor já mostrou o erro */ } finally { setSaving(false); }
  }

  function remove(movement: Movement) {
    confirmDialog({
      message: `Remover ${MOVEMENT_LABELS[movement.type]} de ${formatDate(movement.date)} (${money(movement.amount)})?`,
      header: 'Remover movimentação', icon: 'pi pi-exclamation-triangle', acceptLabel: 'Remover',
      rejectLabel: 'Cancelar', acceptClassName: 'p-button-danger',
      accept: async () => {
        try {
          await deleteMovement(inv.id, movement.id);
          await Promise.all([loadMovements(inv.id), onChanged()]);
        } catch { /* o interceptor já mostrou o erro */ }
      },
    });
  }

  const statement = (
    <div>
      <div className="summary-label" style={{ marginBottom: 8 }}>Extrato ({movements.length})</div>
      <MovementStatement movements={movements} onDelete={remove} />
    </div>
  );

  return (
    <Dialog header={inv.closed ? `Extrato · ${inv.name}` : inv.name} visible onHide={onHide} modal
      style={{ width: 'min(500px, 96vw)' }}
      footer={<>
        <Button label="Fechar" text onClick={onHide} />
        {!inv.closed && <Button label="Registrar" loading={saving} disabled={amount === null} onClick={save} />}
      </>}>
      <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {!inv.closed && (
          <>
            <div>
              <label htmlFor="mv-type">Evento</label>
              <Dropdown inputId="mv-type" value={type} options={MOVEMENT_OPTIONS} style={{ marginTop: 4 }}
                onChange={(e) => setType(e.value as FormType)} />
            </div>
            <div>
              <label htmlFor="mv-amount">{MOVEMENT_AMOUNT_LABEL[type]}</label>
              <InputNumber id="mv-amount" value={amount} mode="currency" currency="BRL" locale="pt-BR" min={0}
                style={{ marginTop: 4 }} onValueChange={(e) => setAmount(e.value as number | null)} />
              {preview && (
                <small style={{ fontWeight: 600, color: yieldColor(preview.yieldAmount) }}>
                  Saldo depois {money(preview.balance)} · rendimento {signedMoney(preview.yieldAmount)} ({percent(preview.yieldPercent)})
                </small>
              )}
            </div>
            <div>
              <label htmlFor="mv-date">Data</label>
              <Calendar id="mv-date" value={date} dateFormat="dd/mm/yy" showIcon style={{ marginTop: 4 }}
                minDate={fromIsoDate(inv.openedDate)} maxDate={new Date()}
                onChange={(e) => e.value instanceof Date && setDate(e.value)} />
            </div>
            <div>
              <label htmlFor="mv-note">Observação (opcional)</label>
              <InputText id="mv-note" value={note} maxLength={200} style={{ marginTop: 4 }}
                onChange={(e) => setNote(e.target.value)} />
            </div>
          </>
        )}
        {statement}
      </div>
    </Dialog>
  );
}
