import { useEffect, useState } from 'react';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { ConfirmDialog } from 'primereact/confirmdialog';
import { InvoiceSettingsForm } from '../components/expense/InvoiceSettingsForm';
import { CategoryManager } from '../components/settings/CategoryManager';
import { ImportBatchesSection } from '../components/settings/ImportBatchesSection';
import { RegistryManager } from '../components/investment/RegistryManager';
import { banksApi, holdersApi } from '../api/registries';
import { getSettings } from '../api/settings';
import type { Settings } from '../types';

function header(icon: string, title: string, hint: string) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <i className={icon} aria-hidden style={{ fontSize: 18, color: 'var(--color-primary)' }} />
      <span style={{ display: 'flex', flexDirection: 'column' }}>
        <span>{title}</span>
        <small style={{ fontWeight: 400, color: 'var(--color-text-soft)' }}>{hint}</small>
      </span>
    </span>
  );
}

/** Cadastros e ajustes do app num lugar só. Cada seção carrega seus dados quando abre. */
export function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [open, setOpen] = useState<number[]>([]);

  useEffect(() => { getSettings().then(setSettings).catch(() => { /* interceptor */ }); }, []);

  return (
    <section>
      <ConfirmDialog />
      <h1 className="page-title">Configurações</h1>
      <p className="page-sub">Cadastros e ajustes usados nas despesas e nos investimentos.</p>
      <Accordion multiple activeIndex={open} className="settings-sections"
        onTabChange={(e) => setOpen(Array.isArray(e.index) ? e.index : [e.index])}>
        <AccordionTab header={header('pi pi-credit-card', 'Cartão de crédito', 'Fechamento e vencimento da fatura')}>
          <InvoiceSettingsForm settings={settings} onSaved={setSettings} />
        </AccordionTab>
        <AccordionTab header={header('pi pi-tags', 'Categorias', 'Usadas nas despesas')}>
          {open.includes(1) && <CategoryManager />}
        </AccordionTab>
        <AccordionTab header={header('pi pi-user', 'Titulares', 'Donos dos investimentos')}>
          {open.includes(2) && <RegistryManager api={holdersApi} noun="titular" enabled onChanged={() => {}} />}
        </AccordionTab>
        <AccordionTab header={header('pi pi-building', 'Bancos', 'Onde os títulos estão custodiados')}>
          {open.includes(3) && <RegistryManager api={banksApi} noun="banco" enabled onChanged={() => {}} />}
        </AccordionTab>
        <AccordionTab header={header('pi pi-upload', 'Importações', 'Faturas do Nubank importadas')}>
          {open.includes(4) && <ImportBatchesSection />}
        </AccordionTab>
      </Accordion>
    </section>
  );
}
