import { useState } from 'react';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Button } from 'primereact/button';
import { confirmDialog } from 'primereact/confirmdialog';
import { InvestmentCard } from './InvestmentCard';
import { InvestmentDialog } from './InvestmentDialog';
import { MovementDialog } from './MovementDialog';
import { PortfolioSummary } from './PortfolioSummary';
import { PortfolioFilters } from './PortfolioFilters';
import { EMPTY_FILTER, applyPortfolioFilter, type PortfolioFilter } from '../../utils/portfolioFilter';
import { RegistryDialog, type RegistryTab } from './RegistryDialog';
import { notify } from '../ToastHost';
import { usePortfolio } from '../../hooks/usePortfolio';
import { createInvestment, deleteInvestment, updateInvestment } from '../../api/investments';
import type { CreateInvestmentValues, Investment, InvestmentTermsValues } from '../../types';

/** Carteira: saldo total, títulos abertos e encerrados. */
export function PortfolioTab() {
  const { portfolio, loading, refresh } = usePortfolio();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Investment | null>(null);
  const [moveId, setMoveId] = useState<number | null>(null);
  const [registryOpen, setRegistryOpen] = useState(false);
  const [registryTab, setRegistryTab] = useState<RegistryTab>('holders');
  const [registryVersion, setRegistryVersion] = useState(0);

  const [filter, setFilter] = useState<PortfolioFilter>(EMPTY_FILTER);

  const items = portfolio?.items ?? [];
  const shown = applyPortfolioFilter(items, filter);
  const active = shown.filter((i) => !i.closed);
  const closed = shown.filter((i) => i.closed);
  const totalActive = items.filter((i) => !i.closed).length;
  const moveTarget = items.find((i) => i.id === moveId) ?? null;

  function openForm(investment: Investment | null) { setEditing(investment); setFormOpen(true); }

  function openRegistry(tab: RegistryTab) { setRegistryTab(tab); setRegistryOpen(true); }

  /** Nomes podem ter mudado: recarrega os dropdowns e os cartões. */
  function registryChanged() { setRegistryVersion((v) => v + 1); refresh(); }

  async function save(values: CreateInvestmentValues | InvestmentTermsValues) {
    if (editing) await updateInvestment(editing.id, values); else await createInvestment(values as CreateInvestmentValues);
    notify({ severity: 'success', summary: 'Título salvo', detail: values.name });
    await refresh();
  }

  function remove(investment: Investment) {
    confirmDialog({
      message: `Excluir "${investment.name}" e todas as movimentações dele? Os vínculos com metas também saem.`,
      header: 'Confirmar exclusão', icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Excluir', rejectLabel: 'Cancelar', acceptClassName: 'p-button-danger',
      accept: async () => {
        try {
          await deleteInvestment(investment.id);
          notify({ severity: 'info', summary: 'Título excluído', detail: investment.name });
          await refresh();
        } catch { /* o interceptor já mostrou o erro */ }
      },
    });
  }

  const card = (inv: Investment) => (
    <InvestmentCard key={inv.id} investment={inv} onMove={(i) => setMoveId(i.id)} onEdit={openForm} onDelete={remove} />
  );

  return (
    <div>
      <PortfolioSummary portfolio={portfolio} loading={loading} />
      <div className="toolbar">
        <strong>Aplicações ({active.length === totalActive ? totalActive : `${active.length} de ${totalActive}`})</strong>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button label="Cadastros" icon="pi pi-users" outlined onClick={() => openRegistry('holders')} />
          <Button label="Novo título" icon="pi pi-plus" onClick={() => openForm(null)} />
        </div>
      </div>
      {loading ? (
        <p style={{ color: 'var(--color-text-soft)', textAlign: 'center', padding: 32 }}>Carregando…</p>
      ) : items.length === 0 ? (
        <div className="empty-state card">
          <i className="pi pi-chart-line" />
          <p>Nenhum investimento. Cadastre o primeiro.</p>
          <Button label="Novo título" size="small" onClick={() => openForm(null)} />
        </div>
      ) : (
        <>
          <PortfolioFilters items={items} value={filter} onChange={setFilter} />
          {shown.length === 0 && (
            <div className="empty-state card">
              <i className="pi pi-search" />
              <p>Nenhum título encontrado com essa busca ou filtros.</p>
              <Button label="Limpar busca e filtros" size="small" outlined onClick={() => setFilter({ ...EMPTY_FILTER, sort: filter.sort })} />
            </div>
          )}
          <div className="row-list">{active.map(card)}</div>
          {closed.length > 0 && (
            <Accordion style={{ marginTop: 16 }}>
              <AccordionTab header={`Encerrados (${closed.length})`}>
                <div className="row-list">{closed.map(card)}</div>
              </AccordionTab>
            </Accordion>
          )}
        </>
      )}
      <InvestmentDialog visible={formOpen} editing={editing} onHide={() => setFormOpen(false)} onSave={save}
        reloadKey={registryVersion} onManage={openRegistry} />
      <RegistryDialog visible={registryOpen} tab={registryTab} onTabChange={setRegistryTab}
        onHide={() => setRegistryOpen(false)} onChanged={registryChanged} />
      <MovementDialog investment={moveTarget} onHide={() => setMoveId(null)} onChanged={refresh} />
    </div>
  );
}
