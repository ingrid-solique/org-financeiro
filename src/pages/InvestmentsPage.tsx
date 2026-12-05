import { useState } from 'react';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Button } from 'primereact/button';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { InvestmentCard } from '../components/investment/InvestmentCard';
import { InvestmentDialog } from '../components/investment/InvestmentDialog';
import { MovementDialog } from '../components/investment/MovementDialog';
import { PortfolioSummary } from '../components/investment/PortfolioSummary';
import { RegistryDialog, type RegistryTab } from '../components/investment/RegistryDialog';
import { notify } from '../components/ToastHost';
import { usePortfolio } from '../hooks/usePortfolio';
import { createInvestment, deleteInvestment, updateInvestment } from '../api/investments';
import type { CreateInvestmentValues, Investment, InvestmentTermsValues } from '../types';

export function InvestmentsPage() {
  const { portfolio, loading, refresh } = usePortfolio();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Investment | null>(null);
  const [moveId, setMoveId] = useState<number | null>(null);
  const [registryOpen, setRegistryOpen] = useState(false);
  const [registryTab, setRegistryTab] = useState<RegistryTab>('holders');
  const [registryVersion, setRegistryVersion] = useState(0);

  const items = portfolio?.items ?? [];
  const active = items.filter((i) => !i.closed);
  const closed = items.filter((i) => i.closed);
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
      message: `Excluir "${investment.name}" e todas as movimentações dele?`,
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
    <section>
      <ConfirmDialog />
      <h1 className="page-title">Investimentos</h1>
      <p className="page-sub">Renda fixa: saldo, aportes e rendimento de cada título.</p>
      <PortfolioSummary portfolio={portfolio} loading={loading} />
      <div className="toolbar">
        <strong>Aplicações ({active.length})</strong>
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
    </section>
  );
}
