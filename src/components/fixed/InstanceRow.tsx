import { ToggleButton } from 'primereact/togglebutton';
import { formatDate, money } from '../../utils/format';
import type { FixedExpenseInstance } from '../../types';

interface InstanceRowProps {
  instance: FixedExpenseInstance;
  onTogglePaid: (instance: FixedExpenseInstance) => void;
}

export function InstanceRow({ instance, onTogglePaid }: InstanceRowProps) {
  const overdue = !instance.paid && new Date(instance.dueDate) < new Date();

  return (
    <div className={`expense-row ${instance.paid ? 'paid' : ''}`}>
      <div className="info">
        <div className="desc">{instance.description}</div>
        <div className="meta">
          Vence {formatDate(instance.dueDate)}
          {overdue && <span style={{ color: 'var(--color-out)', fontWeight: 600 }}> · atrasada</span>}
        </div>
        {instance.categoryName && (
          <span className="category-chip">{instance.categoryName}</span>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="amount">{money(instance.amount)}</span>
        <ToggleButton
          onLabel="Paga"
          offLabel="Pagar"
          onIcon="pi pi-check"
          offIcon="pi pi-clock"
          checked={instance.paid}
          onChange={() => onTogglePaid(instance)}
          aria-label={`Marcar ${instance.description} como ${instance.paid ? 'não paga' : 'paga'}`}
        />
      </div>
    </div>
  );
}
