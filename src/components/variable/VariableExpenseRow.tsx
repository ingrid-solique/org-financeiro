import { Button } from 'primereact/button';
import { formatDate, money } from '../../utils/format';
import type { VariableExpense } from '../../types';

interface VariableExpenseRowProps {
  expense: VariableExpense;
  onEdit: (expense: VariableExpense) => void;
  onDelete: (expense: VariableExpense) => void;
}

const SOURCE_LABEL: Record<string, string> = {
  NUBANK: 'Nubank',
  MANUAL: 'Manual',
};

export function VariableExpenseRow({ expense, onEdit, onDelete }: VariableExpenseRowProps) {
  return (
    <div className="expense-row">
      <div className="info">
        <div className="desc">
          {expense.description}
          {expense.installmentInfo && (
            <span style={{ color: 'var(--color-text-soft)', fontWeight: 400, marginLeft: 6 }}>
              ({expense.installmentInfo})
            </span>
          )}
        </div>
        <div className="meta">
          {formatDate(expense.date)}
          {expense.source !== 'MANUAL' && (
            <span style={{
              marginLeft: 8,
              fontSize: 11,
              background: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              borderRadius: 6,
              padding: '1px 6px',
            }}>
              {SOURCE_LABEL[expense.source] ?? expense.source}
            </span>
          )}
        </div>
        {expense.categoryName && (
          <span
            className="category-chip"
            style={{ background: expense.categoryColor ? `${expense.categoryColor}20` : undefined,
                     color: expense.categoryColor ?? undefined }}
          >
            {expense.categoryName}
          </span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        <span className="amount" style={{ color: expense.amount < 0 ? 'var(--color-in)' : 'var(--color-out)' }}>
          {money(expense.amount)}
        </span>
        <Button
          icon="pi pi-pencil"
          text rounded size="small"
          aria-label={`Editar ${expense.description}`}
          onClick={() => onEdit(expense)}
          style={{ color: 'var(--color-primary)' }}
        />
        <Button
          icon="pi pi-trash"
          text rounded size="small"
          severity="danger"
          aria-label={`Excluir ${expense.description}`}
          onClick={() => onDelete(expense)}
        />
      </div>
    </div>
  );
}
