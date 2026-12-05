import { Dialog } from 'primereact/dialog';
import { TabPanel, TabView } from 'primereact/tabview';
import { Button } from 'primereact/button';
import { RegistryManager } from './RegistryManager';
import { banksApi, holdersApi } from '../../api/registries';

export type RegistryTab = 'holders' | 'banks';

interface RegistryDialogProps {
  visible: boolean;
  tab: RegistryTab;
  onTabChange: (tab: RegistryTab) => void;
  onHide: () => void;
  onChanged: () => void;
}

/** Cadastros de titulares e bancos, usados nos títulos de investimento. */
export function RegistryDialog({ visible, tab, onTabChange, onHide, onChanged }: RegistryDialogProps) {
  return (
    <Dialog header="Titulares e bancos" visible={visible} onHide={onHide} modal style={{ width: 'min(480px, 96vw)' }}
      footer={<Button label="Fechar" text onClick={onHide} />}>
      <TabView activeIndex={tab === 'holders' ? 0 : 1} onTabChange={(e) => onTabChange(e.index === 0 ? 'holders' : 'banks')}>
        <TabPanel header="Titulares">
          <RegistryManager api={holdersApi} noun="titular" enabled={visible} onChanged={onChanged} />
        </TabPanel>
        <TabPanel header="Bancos">
          <RegistryManager api={banksApi} noun="banco" enabled={visible} onChanged={onChanged} />
        </TabPanel>
      </TabView>
    </Dialog>
  );
}
