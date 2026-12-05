import { useEffect } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { banksApi, holdersApi } from '../../api/registries';
import { useRegistry } from '../../hooks/useRegistry';
import type { RegistryTab } from './RegistryDialog';
import type { RegistryApi } from '../../api/registries';

interface FieldProps {
  id: string;
  label: string;
  api: RegistryApi;
  enabled: boolean;
  /** Muda quando os cadastros são alterados, para recarregar as opções. */
  reloadKey: number;
  value: number | null;
  onChange: (id: number | null) => void;
  onManage: () => void;
}

function RegistryField({ id, label, api, enabled, reloadKey, value, onChange, onManage }: FieldProps) {
  const { items, refresh } = useRegistry(api, enabled);
  // recarrega as opções quando o diálogo de cadastros altera alguma coisa
  useEffect(() => { if (reloadKey > 0) refresh(); }, [reloadKey, refresh]);
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <label htmlFor={id} style={{ margin: 0 }}>{label} (opcional)</label>
        <Button icon="pi pi-cog" text rounded size="small" aria-label={`Gerenciar ${label.toLowerCase()}s`}
          style={{ color: 'var(--color-primary)', padding: '2px 6px', width: 'auto' }}
          onClick={onManage} />
      </div>
      <Dropdown inputId={id} value={value} options={items} optionLabel="name" optionValue="id"
        placeholder="Selecione" showClear filter={items.length > 8} emptyMessage="Nada cadastrado. Use a engrenagem."
        onChange={(e) => onChange(e.value ?? null)} />
    </div>
  );
}

interface HolderBankFieldsProps {
  enabled: boolean;
  reloadKey: number;
  holderId: number | null;
  bankId: number | null;
  onHolder: (id: number | null) => void;
  onBank: (id: number | null) => void;
  onManage: (tab: RegistryTab) => void;
}

/** Dropdowns de titular e banco do título, com atalho para gerenciar os cadastros. */
export function HolderBankFields(p: HolderBankFieldsProps) {
  return (
    <>
      <RegistryField id="inv-holder" label="Titular" api={holdersApi} enabled={p.enabled} reloadKey={p.reloadKey}
        value={p.holderId} onChange={p.onHolder} onManage={() => p.onManage('holders')} />
      <RegistryField id="inv-bank" label="Banco" api={banksApi} enabled={p.enabled} reloadKey={p.reloadKey}
        value={p.bankId} onChange={p.onBank} onManage={() => p.onManage('banks')} />
    </>
  );
}
