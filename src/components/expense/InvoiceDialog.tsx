import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { CategoryTotals } from './CategoryTotals';
import { VariableExpenseRow } from '../variable/VariableExpenseRow';
import { InstanceRow } from '../fixed/InstanceRow';
import { getCardInvoice } from '../../api/expenseList';
import { formatDate, money, monthLabel } from '../../utils/format';
import type { CardInvoice, FixedExpenseInstance, VariableExpense } from '../../types';

interface InvoiceDialogProps {
  visible: boolean;
  /** Mês de pagamento (YYYY-MM) da fatura. */
  month: string;
  /** Cartão da fatura; null = cartão padrão. */
  cardId: number | null;
  /** Muda a cada alteração feita fora do dialog, para recarregar a fatura. */
  version: number;
  onHide: () => void;
  onEditPurchase: (purchase: VariableExpense) => void;
  onDeletePurchase: (purchase: VariableExpense) => void;
  onEditFixed: (charge: FixedExpenseInstance) => void;
  onDeleteFixed: (charge: FixedExpenseInstance) => void;
}

export function InvoiceDialog({
  visible, month, cardId, version, onHide, onEditPurchase, onDeletePurchase, onEditFixed, onDeleteFixed,
}: InvoiceDialogProps) {
  const [invoice, setInvoice] = useState<CardInvoice | null>(null);

  useEffect(() => {
    if (!visible) { setInvoice(null); return; }
    let cancelled = false;
    getCardInvoice(month, cardId)
      .then((data) => { if (!cancelled) setInvoice(data); })
      .catch(() => { /* o interceptor já mostrou o erro */ });
    return () => { cancelled = true; };
  }, [visible, month, cardId, version]);

  return (
    <Dialog
      header={`Fatura${invoice?.cardName ? ` ${invoice.cardName}` : ''} · ${monthLabel(month)}`}
      visible={visible}
      onHide={onHide}
      style={{ width: 'min(560px, 96vw)' }}
      modal
    >
      {!invoice ? (
        <p style={{ color: 'var(--color-text-soft)', textAlign: 'center' }}>Carregando…</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="summary-strip" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 0 }}>
            <div className="card">
              <div className="summary-label">Vencimento</div>
              <div className="summary-value" style={{ fontSize: 16 }}>{formatDate(invoice.dueDate)}</div>
              {invoice.paid && invoice.paidDate && (
                <small style={{ color: 'var(--color-in)' }}>Paga em {formatDate(invoice.paidDate)}</small>
              )}
            </div>
            <div className="card">
              <div className="summary-label">Total</div>
              <div className="summary-value out">{money(invoice.total)}</div>
              {!invoice.paid && invoice.pendingTotal < invoice.total && (
                <small>Restam {money(invoice.pendingTotal)}</small>
              )}
            </div>
          </div>

          <CategoryTotals items={invoice.byCategory} />

          {invoice.fixedCharges.length > 0 && (
            <div>
              <div className="summary-label" style={{ marginBottom: 8 }}>
                Fixas no cartão ({invoice.fixedCharges.length})
              </div>
              <div className="row-list">
                {invoice.fixedCharges.map((charge) => (
                  <InstanceRow key={charge.id} instance={charge} recurring onEdit={onEditFixed} onDelete={onDeleteFixed} />
                ))}
              </div>
            </div>
          )}
          <div>
            <div className="summary-label" style={{ marginBottom: 8 }}>
              Compras ({invoice.purchases.length})
            </div>
            <div className="row-list">
              {invoice.purchases.map((purchase) => (
                <VariableExpenseRow key={purchase.id} expense={purchase}
                  onEdit={onEditPurchase} onDelete={onDeletePurchase} />
              ))}
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
}
