import { ToggleButton } from 'primereact/togglebutton';
import { Button } from 'primereact/button';
import { formatDate, money } from '../../utils/format';
import { PAYMENT_ICON, PAYMENT_LABEL } from '../../utils/paymentMethods';
import { RecurringIcon } from '../RecurringIcon';
import type { FixedExpenseInstance } from '../../types';

interface InstanceRowProps {
  instance: FixedExpenseInstance;
  /** Parcela, ex.: "2/5" (crediário). */
  installmentInfo?: string | null;
  /** Despesa fixa: mostra o ícone de recorrente, como nas receitas. */
  recurring?: boolean;
  /** Sem esta ação (ex.: fixa dentro da fatura), o pagamento acontece pela fatura. */
  onTogglePaid?: (instance: FixedExpenseInstance) => void;
  onEdit: (instance: FixedExpenseInstance) => void;
  onDelete: (instance: FixedExpenseInstance) => void;
}

/** Linha com vencimento e botão de pagar: ocorrência de fixa ou despesa fora do cartão. */
export function InstanceRow({ instance, installmentInfo, recurring, onTogglePaid, onEdit, onDelete }: InstanceRowProps) {
  const overdue = !!onTogglePaid && !instance.paid && new Date(instance.dueDate) < new Date();

  return (
    <div className={`expense-row ${instance.paid ? 'paid' : ''}`}>
      <div className="info">
        <div className="desc">
          {recurring && <RecurringIcon />}
          {instance.description}
          {installmentInfo && (
            <span style={{ color: 'var(--color-text-soft)', fontWeight: 400, marginLeft: 6 }}>({installmentInfo})</span>
          )}
        </div>
        <div className="meta">
          {instance.paymentMethod && (
            <span><i className={PAYMENT_ICON[instance.paymentMethod]} aria-hidden style={{ fontSize: 11 }} />{' '}
              {PAYMENT_LABEL[instance.paymentMethod]} · </span>
          )}
          {onTogglePaid ? 'Vence' : 'Cobrança em'} {formatDate(instance.dueDate)}
          {overdue && (
            <span style={{ color: 'var(--color-out)', fontWeight: 600 }}> · atrasada</span>
          )}
        </div>
        {instance.categoryName && (
          <span className="category-chip">{instance.categoryName}</span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span className="amount">{money(instance.amount)}</span>

        {onTogglePaid && (
          <ToggleButton
            onLabel="Paga"
            offLabel="Pagar"
            onIcon="pi pi-check"
            offIcon="pi pi-clock"
            checked={instance.paid}
            onChange={() => onTogglePaid(instance)}
            aria-label={`Marcar ${instance.description} como ${instance.paid ? 'não paga' : 'paga'}`}
          />
        )}

        <Button
          icon="pi pi-pencil"
          text
          rounded
          size="small"
          aria-label={`Editar ${instance.description}`}
          onClick={() => onEdit(instance)}
          style={{ color: 'var(--color-primary)' }}
        />

        <Button
          icon="pi pi-trash"
          text
          rounded
          size="small"
          severity="danger"
          aria-label={`Excluir ${instance.description}`}
          onClick={() => onDelete(instance)}
        />
      </div>
    </div>
  );
}
