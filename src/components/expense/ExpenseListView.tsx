import { Button } from 'primereact/button';
import { InstanceRow } from '../fixed/InstanceRow';
import { InvoiceRow } from './InvoiceRow';
import type { ExpenseList, ExpenseListItem, FixedExpenseInstance } from '../../types';

interface ExpenseListViewProps {
  list: ExpenseList | null;
  loading: boolean;
  onTogglePaid: (instance: FixedExpenseInstance) => void;
  onEdit: (instance: FixedExpenseInstance) => void;
  onDelete: (instance: FixedExpenseInstance) => void;
  onToggleInvoice: (item: ExpenseListItem) => void;
  onOpenInvoice: (item: ExpenseListItem) => void;
  onNew: () => void;
}

function toInstance(item: ExpenseListItem): FixedExpenseInstance {
  return {
    id: item.id ?? 0,
    fixedExpenseId: item.fixedExpenseId ?? 0,
    description: item.description,
    categoryName: item.categoryName,
    amount: item.amount,
    dueDate: item.dueDate,
    paid: item.paid,
    paidDate: item.paidDate,
  };
}

/** Lista única já ordenada pelo backend: vencidas, a vencer e pagas. */
export function ExpenseListView(props: ExpenseListViewProps) {
  const { list, loading, onNew } = props;

  if (loading) {
    return <p style={{ color: 'var(--color-text-soft)', textAlign: 'center', padding: 32 }}>Carregando…</p>;
  }

  if (!list || list.items.length === 0) {
    return (
      <div className="empty-state card">
        <i className="pi pi-calendar" />
        <p>Nenhuma despesa neste mês. Cadastre a primeira.</p>
        <Button label="Nova despesa" size="small" onClick={onNew} />
      </div>
    );
  }

  return (
    <div className="row-list">
      {list.items.map((item) =>
        item.kind === 'CARD_INVOICE' ? (
          <InvoiceRow key={item.key} item={item}
            onTogglePaid={props.onToggleInvoice} onOpen={props.onOpenInvoice} />
        ) : (
          <InstanceRow key={item.key} instance={toInstance(item)}
            onTogglePaid={props.onTogglePaid} onEdit={props.onEdit} onDelete={props.onDelete} />
        ),
      )}
    </div>
  );
}
