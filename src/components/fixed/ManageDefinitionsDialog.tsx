import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { money } from '../../utils/format';
import type { FixedExpenseDefinition } from '../../types';

interface ManageDefinitionsDialogProps {
  visible: boolean;
  definitions: FixedExpenseDefinition[];
  onHide: () => void;
  onEdit: (definition: FixedExpenseDefinition) => void;
  onDelete: (definition: FixedExpenseDefinition) => void;
}

export function ManageDefinitionsDialog({
  visible,
  definitions,
  onHide,
  onEdit,
  onDelete,
}: ManageDefinitionsDialogProps) {
  return (
    <Dialog
      header="Despesas fixas cadastradas"
      visible={visible}
      onHide={onHide}
      style={{ width: 'min(520px, 94vw)' }}
      modal
    >
      <div className="row-list">
        {definitions.map((def) => (
          <div key={def.id} className="expense-row" style={{ padding: '10px 12px' }}>
            <div className="info">
              <div className="desc" style={{ textDecoration: def.active ? undefined : 'line-through', opacity: def.active ? 1 : 0.6 }}>
                {def.description}
              </div>
              <div className="meta">
                {money(def.amount)} · venc. dia {def.dueDay}
                {!def.active && ' · inativa'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Button
                icon="pi pi-pencil"
                text
                rounded
                size="small"
                aria-label={`Editar ${def.description}`}
                onClick={() => onEdit(def)}
              />
              <Button
                icon="pi pi-trash"
                text
                rounded
                size="small"
                severity="danger"
                aria-label={`Excluir ${def.description}`}
                onClick={() => onDelete(def)}
              />
            </div>
          </div>
        ))}
        {definitions.length === 0 && (
          <p style={{ color: 'var(--color-text-soft)', textAlign: 'center' }}>
            Nenhuma despesa fixa cadastrada.
          </p>
        )}
      </div>
    </Dialog>
  );
}
