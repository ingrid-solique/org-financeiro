import { useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { MultiSelect } from 'primereact/multiselect';
import { Button } from 'primereact/button';
import { LIQUIDITY_OPTIONS } from '../../utils/investments';
import {
  EMPTY_FILTER, SORT_OPTIONS, activeFilterCount, optionsFrom, type PortfolioFilter, type PortfolioSort,
} from '../../utils/portfolioFilter';
import type { Investment, Liquidity } from '../../types';

interface PortfolioFiltersProps {
  items: Investment[];
  value: PortfolioFilter;
  onChange: (filter: PortfolioFilter) => void;
}

const FIELD = { marginTop: 4, width: '100%' } as const;

/** Busca por texto, ordem e filtros (titular, banco, liquidez) da carteira. */
export function PortfolioFilters({ items, value, onChange }: PortfolioFiltersProps) {
  const [open, setOpen] = useState(false);
  const count = activeFilterCount(value);
  const holders = optionsFrom(items, (i) => [i.holderId, i.holderName]);
  const banks = optionsFrom(items, (i) => [i.bankId, i.bankName]);
  const set = (patch: Partial<PortfolioFilter>) => onChange({ ...value, ...patch });

  return (
    <div className="card" style={{ marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ position: 'relative' }}>
        <i className="pi pi-search" aria-hidden
          style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-soft)' }} />
        <InputText value={value.text} placeholder="Buscar por nome, banco, titular…" aria-label="Buscar na carteira"
          style={{ width: '100%', paddingLeft: 36 }} onChange={(e) => set({ text: e.target.value })} />
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Dropdown value={value.sort} options={SORT_OPTIONS} aria-label="Ordenar" title="Ordenar por"
          className="portfolio-sort" dropdownIcon="pi pi-sort-alt"
          style={{ flex: 1, minWidth: 0 }} onChange={(e) => set({ sort: e.value as PortfolioSort })} />
        <Button icon="pi pi-filter" outlined={!open} badge={count ? String(count) : undefined}
          aria-label={count ? `Filtros (${count})` : 'Filtros'} title="Filtrar por titular, banco e liquidez"
          aria-expanded={open} style={{ flexShrink: 0, width: 48, height: 44 }} onClick={() => setOpen((o) => !o)} />
      </div>
      {open && (
        <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>
            <label htmlFor="pf-holder">Titular</label>
            <MultiSelect inputId="pf-holder" value={value.holderIds} options={holders} display="chip"
              placeholder={holders.length ? 'Todos' : 'Nenhum título com titular'} disabled={!holders.length}
              style={FIELD} onChange={(e) => set({ holderIds: e.value as number[] })} />
          </div>
          <div>
            <label htmlFor="pf-bank">Banco</label>
            <MultiSelect inputId="pf-bank" value={value.bankIds} options={banks} display="chip"
              placeholder={banks.length ? 'Todos' : 'Nenhum título com banco'} disabled={!banks.length}
              style={FIELD} onChange={(e) => set({ bankIds: e.value as number[] })} />
          </div>
          <div>
            <label htmlFor="pf-liquidity">Liquidez</label>
            <MultiSelect inputId="pf-liquidity" value={value.liquidities} options={LIQUIDITY_OPTIONS} display="chip"
              placeholder="Todas" style={FIELD} onChange={(e) => set({ liquidities: e.value as Liquidity[] })} />
          </div>
          {(count > 0 || value.text) && (
            <Button label="Limpar busca e filtros" icon="pi pi-filter-slash" text size="small" style={{ alignSelf: 'flex-start', width: 'auto' }}
              onClick={() => onChange({ ...EMPTY_FILTER, sort: value.sort })} />
          )}
        </div>
      )}
    </div>
  );
}
