import { Button } from 'primereact/button';
import { formatDate, money } from '../../utils/format';
import { MOVEMENT_LABELS } from '../../utils/investments';
import type { Movement } from '../../types';

interface MovementStatementProps {
  movements: Movement[];
  onDelete: (movement: Movement) => void;
}

/** Extrato do título: do mais recente para o mais antigo. */
export function MovementStatement({ movements, onDelete }: MovementStatementProps) {
  if (movements.length === 0) {
    return <small style={{ color: 'var(--color-text-soft)' }}>Nenhuma movimentação.</small>;
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {movements.map((m) => (
        <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{MOVEMENT_LABELS[m.type]}</div>
            <small style={{ color: 'var(--color-text-soft)' }}>
              {formatDate(m.date)} · saldo depois {money(m.balanceAfter)}
            </small>
            {m.note && <div><small>{m.note}</small></div>}
          </div>
          <strong>{money(m.amount)}</strong>
          {m.type === 'INITIAL_DEPOSIT' ? (
            <span style={{ width: 32 }} />
          ) : (
            <Button icon="pi pi-trash" text rounded size="small" severity="danger"
              aria-label={`Remover ${MOVEMENT_LABELS[m.type]} de ${formatDate(m.date)}`} onClick={() => onDelete(m)} />
          )}
        </div>
      ))}
    </div>
  );
}
