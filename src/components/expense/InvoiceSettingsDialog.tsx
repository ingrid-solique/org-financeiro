import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { updateSettings } from '../../api/settings';
import { notify } from '../ToastHost';
import type { Settings } from '../../types';

interface InvoiceSettingsDialogProps {
  visible: boolean;
  settings: Settings | null;
  onHide: () => void;
  onSaved: () => Promise<void>;
}

export function InvoiceSettingsDialog({ visible, settings, onHide, onSaved }: InvoiceSettingsDialogProps) {
  const [closingDay, setClosingDay] = useState<number | null>(25);
  const [dueDay, setDueDay] = useState<number | null>(10);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible && settings) {
      setClosingDay(settings.invoiceClosingDay);
      setDueDay(settings.invoiceDueDay);
    }
  }, [visible, settings]);

  async function save() {
    if (!closingDay || !dueDay) return;
    setSaving(true);
    try {
      await updateSettings({ invoiceClosingDay: closingDay, invoiceDueDay: dueDay });
      notify({ severity: 'success', summary: 'Configuração da fatura salva' });
      await onSaved();
      onHide();
    } catch {
      /* o interceptor já mostrou o erro */
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      header="Fatura do cartão"
      visible={visible}
      onHide={onHide}
      style={{ width: 'min(420px, 96vw)' }}
      modal
      footer={
        <>
          <Button label="Cancelar" text onClick={onHide} />
          <Button label="Salvar" loading={saving} disabled={!closingDay || !dueDay} onClick={save} />
        </>
      }
    >
      <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label htmlFor="set-closing">Dia de fechamento</label>
          <InputNumber id="set-closing" value={closingDay} min={1} max={28} useGrouping={false}
            onValueChange={(e) => setClosingDay(e.value as number | null)} style={{ marginTop: 4 }} />
          <small style={{ color: 'var(--color-text-soft)' }}>
            Compras até esse dia entram na fatura que vence no mês seguinte. Vale para novas compras;
            as já lançadas mantêm o mês de pagamento.
          </small>
        </div>
        <div>
          <label htmlFor="set-due">Dia de vencimento</label>
          <InputNumber id="set-due" value={dueDay} min={1} max={28} useGrouping={false}
            onValueChange={(e) => setDueDay(e.value as number | null)} style={{ marginTop: 4 }} />
          <small style={{ color: 'var(--color-text-soft)' }}>
            Dia em que a fatura vence. Vale para todas as faturas.
          </small>
        </div>
      </div>
    </Dialog>
  );
}
