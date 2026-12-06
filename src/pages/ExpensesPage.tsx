import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from 'primereact/button';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { MonthSelector } from '../components/MonthSelector';
import { ExpenseDialog } from '../components/expense/ExpenseDialog';
import { ExpenseListView } from '../components/expense/ExpenseListView';
import { ExpenseSummary } from '../components/expense/ExpenseSummary';
import { InvoiceDialog } from '../components/expense/InvoiceDialog';
import { InvoiceSettingsDialog } from '../components/expense/InvoiceSettingsDialog';
import { FixedDeleteDialog } from '../components/fixed/FixedDeleteDialog';
import { FixedExpenseDialog } from '../components/fixed/FixedExpenseDialog';
import { VariableExpenseDialog } from '../components/variable/VariableExpenseDialog';
import { useExpenseList } from '../hooks/useExpenseList';
import { usePurchaseActions } from '../hooks/usePurchaseActions';
import { createExpense } from '../api/expenses';
import { setCardInvoicePaid } from '../api/expenseList';
import { deleteFixedExpense, listFixedExpenses, markInstancePaid, updateFixedExpense } from '../api/fixedExpenses';
import { deleteVariableExpense, updateVariableExpense } from '../api/variableExpenses';
import { notify } from '../components/ToastHost';
import { currentMonth } from '../utils/format';
import type {
  CreateExpensePayload, ExpenseListItem, FixedDeleteScope, FixedExpenseDefinition, FixedExpenseInstance, VariableExpense,
} from '../types';

const DELETED_MESSAGE: Record<FixedDeleteScope, string> = {
  OCCURRENCE: 'Ocorrência excluída',
  FOLLOWING: 'Despesa encerrada',
  ALL: 'Despesa excluída',
};

/** Executa uma ação; erros de API já são exibidos pelo interceptor. */
async function safely(action: () => Promise<unknown>) {
  try { await action(); } catch { /* toast do interceptor */ }
}

/** Mês vindo da URL (?month=YYYY-MM), por exemplo após uma importação; inválido cai no mês atual. */
function initialMonth(param: string | null): string {
  return param && /^\d{4}-(0[1-9]|1[0-2])$/.test(param) ? param : currentMonth();
}

export function ExpensesPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [month, setMonth] = useState(() => initialMonth(params.get('month')));
  const { list, categories, settings, loading, refresh } = useExpenseList(month);

  const [newVisible, setNewVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [invoiceVisible, setInvoiceVisible] = useState(false);
  const [invoiceVersion, setInvoiceVersion] = useState(0);
  const [editFixed, setEditFixed] = useState<FixedExpenseDefinition | null>(null);
  const [editPurchase, setEditPurchase] = useState<VariableExpense | null>(null);
  const [deletingFixed, setDeletingFixed] = useState<FixedExpenseInstance | null>(null);
  const purchaseActions = usePurchaseActions(month, reload, setEditPurchase);

  async function reload() {
    await refresh();
    setInvoiceVersion((v) => v + 1);
  }

  function confirmDelete(message: string, action: () => Promise<unknown>) {
    confirmDialog({
      message, header: 'Confirmar exclusão', icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Excluir', rejectLabel: 'Cancelar', acceptClassName: 'p-button-danger',
      accept: () => safely(async () => { await action(); await reload(); }),
    });
  }

  const handleCreate = (payload: CreateExpensePayload) =>
    createExpense(payload).then(() => {
      notify({ severity: 'success', summary: 'Despesa salva' });
      return reload();
    });

  const toggleFixed = (i: FixedExpenseInstance) => safely(async () => {
    const updated = await markInstancePaid(i.id, !i.paid);
    notify({ severity: 'success', summary: updated.paid ? 'Marcada como paga' : 'Pagamento desfeito', detail: i.description });
    await reload();
  });

  const toggleInvoice = (item: ExpenseListItem) => safely(async () => {
    await setCardInvoicePaid(month, !item.paid);
    notify({ severity: 'success', summary: item.paid ? 'Pagamento da fatura desfeito' : 'Fatura marcada como paga' });
    await reload();
  });

  const startEditFixed = (i: FixedExpenseInstance) => safely(async () => {
    const definitions = await listFixedExpenses();
    setEditFixed(definitions.find((d) => d.id === i.fixedExpenseId) ?? null);
  });

  async function removeFixed(i: FixedExpenseInstance, scope: FixedDeleteScope) {
    await deleteFixedExpense(i.fixedExpenseId, scope, i.month ?? month);
    notify({ severity: 'info', summary: DELETED_MESSAGE[scope], detail: i.description });
    await reload();
  }

  const deletePurchase = (p: VariableExpense) => confirmDelete(
    `Excluir "${p.description}"?`, () => deleteVariableExpense(p.id));

  return (
    <section>
      <ConfirmDialog />
      <h1 className="page-title">Despesas</h1>
      <p className="page-sub">Vencidas primeiro, depois as próximas a vencer. Pagas ficam no final.</p>

      <div className="toolbar">
        <MonthSelector month={month} onChange={setMonth} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Button icon="pi pi-cog" outlined aria-label="Configurar fatura do cartão"
            onClick={() => setSettingsVisible(true)} />
          <Button label="Importar" icon="pi pi-upload" outlined
            onClick={() => navigate('/despesas/importar')} />
          <Button label="Nova despesa" icon="pi pi-plus" onClick={() => setNewVisible(true)} />
        </div>
      </div>

      <ExpenseSummary totalPaid={list?.totalPaid ?? 0} totalPending={list?.totalPending ?? 0} loading={loading} />

      <ExpenseListView
        list={list} loading={loading}
        fixedActions={{ onTogglePaid: toggleFixed, onEdit: startEditFixed, onDelete: setDeletingFixed }}
        purchaseActions={purchaseActions}
        onToggleInvoice={toggleInvoice} onOpenInvoice={() => setInvoiceVisible(true)}
        onNew={() => setNewVisible(true)}
      />

      <ExpenseDialog visible={newVisible} categories={categories} settings={settings}
        onHide={() => setNewVisible(false)} onSave={handleCreate} />

      <InvoiceSettingsDialog visible={settingsVisible} settings={settings}
        onHide={() => setSettingsVisible(false)} onSaved={reload} />

      <InvoiceDialog visible={invoiceVisible} month={month} version={invoiceVersion}
        onHide={() => setInvoiceVisible(false)}
        onEditPurchase={setEditPurchase} onDeletePurchase={deletePurchase}
        onEditFixed={startEditFixed} onDeleteFixed={setDeletingFixed} />

      <FixedDeleteDialog instance={deletingFixed} month={deletingFixed?.month ?? month}
        onHide={() => setDeletingFixed(null)} onConfirm={removeFixed} />
      <FixedExpenseDialog visible={!!editFixed} editing={editFixed} categories={categories}
        onHide={() => setEditFixed(null)}
        onSave={async (payload) => {
          if (!editFixed) return;
          await updateFixedExpense(editFixed.id, payload);
          notify({ severity: 'success', summary: 'Despesa fixa salva' });
          await reload();
        }} />

      <VariableExpenseDialog visible={!!editPurchase} editing={editPurchase}
        categories={categories} settings={settings}
        onHide={() => setEditPurchase(null)}
        onSave={async (payload) => {
          if (!editPurchase) return;
          await updateVariableExpense(editPurchase.id, payload);
          notify({ severity: 'success', summary: 'Despesa salva' });
          await reload();
        }} />
    </section>
  );
}
