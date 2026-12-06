import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from 'primereact/button';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { MonthSelector } from '../components/MonthSelector';
import { ExpenseSummary } from '../components/expense/ExpenseSummary';
import { IncomeDialog } from '../components/income/IncomeDialog';
import { IncomeRow } from '../components/income/IncomeRow';
import { notify } from '../components/ToastHost';
import { useIncomeList } from '../hooks/useIncomeList';
import {
  createIncome, deleteUniqueIncome, endRecurringIncome, setIncomeReceived,
  updateRecurringIncome, updateUniqueIncome,
} from '../api/incomes';
import { monthFromParam } from '../utils/format';
import type { IncomeFormValues, IncomeItem } from '../types';

/** Executa uma ação; erros de API já são exibidos pelo interceptor. */
async function safely(action: () => Promise<unknown>) {
  try { await action(); } catch { /* toast do interceptor */ }
}

export function IncomesPage() {
  const [params] = useSearchParams();
  const [month, setMonth] = useState(() => monthFromParam(params.get('month')));
  const { list, loading, refresh } = useIncomeList(month);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [editing, setEditing] = useState<IncomeItem | null>(null);

  function openNew() { setEditing(null); setDialogVisible(true); }

  async function save(values: IncomeFormValues) {
    if (!editing) await createIncome(values);
    else if (editing.recurringId) await updateRecurringIncome(editing.recurringId, values);
    else await updateUniqueIncome(editing.id, values);
    notify({ severity: 'success', summary: 'Receita salva' });
    await refresh();
  }

  const toggleReceived = (item: IncomeItem) => safely(async () => {
    await setIncomeReceived(item.id, !item.received);
    notify({ severity: 'success', summary: item.received ? 'Recebimento desfeito' : 'Marcada como recebida', detail: item.description });
    await refresh();
  });

  function remove(item: IncomeItem) {
    const recurringId = item.recurringId;
    confirmDialog({
      message: recurringId
        ? `Encerrar a recorrência "${item.description}"? Os meses já recebidos continuam no histórico. `
          + 'Este mês e os próximos que ainda não foram recebidos serão removidos.'
        : `Excluir "${item.description}"?`,
      header: recurringId ? 'Encerrar recorrência' : 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: recurringId ? 'Encerrar' : 'Excluir', rejectLabel: 'Cancelar', acceptClassName: 'p-button-danger',
      accept: () => safely(async () => {
        if (recurringId) await endRecurringIncome(recurringId); else await deleteUniqueIncome(item.id);
        notify({ severity: 'info', summary: recurringId ? 'Recorrência encerrada' : 'Receita excluída', detail: item.description });
        await refresh();
      }),
    });
  }

  return (
    <section>
      <ConfirmDialog />
      <h1 className="page-title">Receitas</h1>
      <p className="page-sub">Atrasadas primeiro, depois as a receber. Recebidas ficam no final.</p>

      <div className="toolbar">
        <MonthSelector month={month} onChange={setMonth} />
        <Button label="Nova receita" icon="pi pi-plus" onClick={openNew} />
      </div>

      <ExpenseSummary totalPaid={list?.totalReceived ?? 0} totalPending={list?.totalPending ?? 0} loading={loading}
        paidLabel="Recebido" pendingLabel="A receber" pendingClass="" />

      {loading ? (
        <p style={{ color: 'var(--color-text-soft)', textAlign: 'center', padding: 32 }}>Carregando…</p>
      ) : !list || list.items.length === 0 ? (
        <div className="empty-state card">
          <i className="pi pi-arrow-down-left" />
          <p>Nenhuma receita neste mês. Cadastre a primeira.</p>
          <Button label="Nova receita" size="small" onClick={openNew} />
        </div>
      ) : (
        <div className="row-list">
          {list.items.map((item) => (
            <IncomeRow key={item.id} item={item} onToggleReceived={toggleReceived}
              onEdit={(i) => { setEditing(i); setDialogVisible(true); }} onDelete={remove} />
          ))}
        </div>
      )}

      <IncomeDialog visible={dialogVisible} editing={editing}
        onHide={() => setDialogVisible(false)} onSave={save} />
    </section>
  );
}
