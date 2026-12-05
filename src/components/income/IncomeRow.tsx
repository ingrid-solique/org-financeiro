import { Button } from 'primereact/button';
import { ToggleButton } from 'primereact/togglebutton';
import { formatDate, money } from '../../utils/format';
import type { IncomeItem } from '../../types';

interface IncomeRowProps {
  item: IncomeItem;
  onToggleReceived: (item: IncomeItem) => void;
  onEdit: (item: IncomeItem) => void;
  onDelete: (item: IncomeItem) => void;
}

export function IncomeRow({ item, onToggleReceived, onEdit, onDelete }: IncomeRowProps) {
  const recurring = item.recurringId !== null;

  return (
    <div className="expense-row" style={{ opacity: item.received ? 0.62 : 1 }}>
      <div className="info">
        <div className="desc">
          {recurring && (
            <i className="pi pi-sync" title="Recorrente" aria-label="Recorrente"
              style={{ marginRight: 6, fontSize: 13, color: 'var(--color-primary)' }} />
          )}
          {item.description}
        </div>
        <div className="meta">
          {item.received && item.receivedDate
            ? `Recebida em ${formatDate(item.receivedDate)}`
            : `Previsto para ${formatDate(item.date)}`}
          {item.status === 'OVERDUE' && (
            <span style={{ color: 'var(--color-out)', fontWeight: 600 }}> · atrasada</span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span className="amount" style={{ color: 'var(--color-in)' }}>{money(item.amount)}</span>
        <ToggleButton
          onLabel="Recebida"
          offLabel="Receber"
          onIcon="pi pi-check"
          offIcon="pi pi-clock"
          checked={item.received}
          onChange={() => onToggleReceived(item)}
          aria-label={`Marcar ${item.description} como ${item.received ? 'não recebida' : 'recebida'}`}
        />
        <Button icon="pi pi-pencil" text rounded size="small" style={{ color: 'var(--color-primary)' }}
          aria-label={`Editar ${item.description}`} onClick={() => onEdit(item)} />
        <Button icon={recurring ? 'pi pi-times-circle' : 'pi pi-trash'} text rounded size="small" severity="danger"
          aria-label={`${recurring ? 'Encerrar recorrência de' : 'Excluir'} ${item.description}`}
          onClick={() => onDelete(item)} />
      </div>
    </div>
  );
}
