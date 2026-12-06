import { useEffect, useState } from 'react';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { updateSettings } from '../../api/settings';
import { notify } from '../ToastHost';
import type { Settings } from '../../types';

interface InvoiceSettingsFormProps {
  settings: Settings | null;
  onSaved: (settings: Settings) => void;
  /** Botão extra ao lado de Salvar (ex.: Cancelar no diálogo). */
  extraAction?: React.ReactNode;
}

const SOFT = { color: 'var(--color-text-soft)' } as const;

/** Dias de fechamento e vencimento da fatura do cartão. */
export function InvoiceSettingsForm({ settings, onSaved, extraAction }: InvoiceSettingsFormProps) {
  const [closingDay, setClosingDay] = useState<number | null>(settings?.invoiceClosingDay ?? 25);
  const [dueDay, setDueDay] = useState<number | null>(settings?.invoiceDueDay ?? 10);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setClosingDay(settings.invoiceClosingDay);
    setDueDay(settings.invoiceDueDay);
  }, [settings]);

  async function save() {
    if (!closingDay || !dueDay) return;
    setSaving(true);
    try {
      const saved = await updateSettings({ invoiceClosingDay: closingDay, invoiceDueDay: dueDay });
      notify({ severity: 'success', summary: 'Configuração da fatura salva' });
      onSaved(saved);
    } catch {
      /* o interceptor já mostrou o erro */
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <label htmlFor="set-closing">Dia de fechamento</label>
        <InputNumber id="set-closing" value={closingDay} min={1} max={28} useGrouping={false}
          onValueChange={(e) => setClosingDay(e.value as number | null)} style={{ marginTop: 4, maxWidth: 120 }} />
        <small style={SOFT}>
          Compras até esse dia entram na fatura que vence no mês seguinte. Vale para novas compras;
          as já lançadas mantêm o mês da fatura.
        </small>
      </div>
      <div>
        <label htmlFor="set-due">Dia de vencimento</label>
        <InputNumber id="set-due" value={dueDay} min={1} max={28} useGrouping={false}
          onValueChange={(e) => setDueDay(e.value as number | null)} style={{ marginTop: 4, maxWidth: 120 }} />
        <small style={SOFT}>Dia em que a fatura vence. Vale para todas as faturas.</small>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        {extraAction}
        <Button label="Salvar" loading={saving} disabled={!closingDay || !dueDay} style={{ width: 'auto' }} onClick={save} />
      </div>
    </div>
  );
}
