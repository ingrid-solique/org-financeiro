import { confirmDialog } from 'primereact/confirmdialog';
import { notify } from '../components/ToastHost';
import { deleteVariableExpense, listByPaymentMonth, setPurchasePaid } from '../api/variableExpenses';
import type { RowActions } from '../components/expense/ExpenseListView';
import type { FixedExpenseInstance, VariableExpense } from '../types';

/** Ações das linhas de despesas fora do cartão (dinheiro, Pix, parcela do crediário). */
export function usePurchaseActions(month: string, reload: () => Promise<void>,
                                   onEdit: (purchase: VariableExpense) => void): RowActions {
  async function safely(action: () => Promise<unknown>) {
    try { await action(); } catch { /* o interceptor já mostrou o erro */ }
  }

  return {
    onTogglePaid: (row: FixedExpenseInstance) => safely(async () => {
      const updated = await setPurchasePaid(row.id, !row.paid);
      notify({ severity: 'success', summary: updated.paid ? 'Marcada como paga' : 'Pagamento desfeito', detail: row.description });
      await reload();
    }),
    onEdit: (row: FixedExpenseInstance) => safely(async () => {
      const purchase = (await listByPaymentMonth(month)).find((p) => p.id === row.id);
      if (purchase) onEdit(purchase);
    }),
    onDelete: (row: FixedExpenseInstance) => confirmDialog({
      message: `Excluir "${row.description}"?`, header: 'Confirmar exclusão', icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Excluir', rejectLabel: 'Cancelar', acceptClassName: 'p-button-danger',
      accept: () => safely(async () => {
        await deleteVariableExpense(row.id);
        notify({ severity: 'info', summary: 'Despesa excluída', detail: row.description });
        await reload();
      }),
    }),
  };
}
