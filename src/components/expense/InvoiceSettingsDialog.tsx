import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InvoiceSettingsForm } from './InvoiceSettingsForm';
import type { Settings } from '../../types';

interface InvoiceSettingsDialogProps {
  visible: boolean;
  settings: Settings | null;
  onHide: () => void;
  onSaved: () => Promise<void>;
}

/** Atalho da tela de despesas para os dias da fatura (o mesmo formulário das Configurações). */
export function InvoiceSettingsDialog({ visible, settings, onHide, onSaved }: InvoiceSettingsDialogProps) {
  return (
    <Dialog header="Fatura do cartão" visible={visible} onHide={onHide} style={{ width: 'min(420px, 96vw)' }} modal>
      <InvoiceSettingsForm settings={settings}
        extraAction={<Button label="Cancelar" text style={{ width: 'auto' }} onClick={onHide} />}
        onSaved={async () => { await onSaved(); onHide(); }} />
    </Dialog>
  );
}
