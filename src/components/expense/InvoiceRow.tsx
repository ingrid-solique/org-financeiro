import { Button } from 'primereact/button';
import { ToggleButton } from 'primereact/togglebutton';
import { formatDate, money } from '../../utils/format';
import type { ExpenseListItem } from '../../types';

interface InvoiceRowProps {
  item: ExpenseListItem;
  onTogglePaid: (item: ExpenseListItem) => void;
  onOpen: (item: ExpenseListItem) => void;
}

/** Linha da fatura do cartão: paga todas as compras de uma vez. */
export function InvoiceRow({ item, onTogglePaid, onOpen }: InvoiceRowProps) {
  const remaining = !item.paid && item.pendingAmount < item.amount;
  const count = item.purchaseCount ?? 0;

  return (
    <div className={`expense-row ${item.paid ? 'paid' : ''}`}>
      <div className="info">
        <div className="desc">
          <i className="pi pi-credit-card" style={{ marginRight: 8, color: item.cardColor ?? 'var(--color-primary)' }} />
          {item.description}
        </div>
        <div className="meta">
          Vence {formatDate(item.dueDate)} · {count} {count === 1 ? 'compra' : 'compras'}
          {item.status === 'OVERDUE' && (
            <span style={{ color: 'var(--color-out)', fontWeight: 600 }}> · atrasada</span>
          )}
          {remaining && <span> · restam {money(item.pendingAmount)}</span>}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span className="amount">{money(item.amount)}</span>
        <ToggleButton
          onLabel="Paga"
          offLabel="Pagar"
          onIcon="pi pi-check"
          offIcon="pi pi-clock"
          checked={item.paid}
          onChange={() => onTogglePaid(item)}
          aria-label={`Marcar ${item.description} como ${item.paid ? 'não paga' : 'paga'}`}
        />
        <Button
          icon="pi pi-list"
          text
          rounded
          size="small"
          aria-label={`Ver compras da ${item.description}`}
          onClick={() => onOpen(item)}
          style={{ color: 'var(--color-primary)' }}
        />
      </div>
    </div>
  );
}
