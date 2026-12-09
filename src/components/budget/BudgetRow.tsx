import { Button } from 'primereact/button';
import { ProgressBar } from 'primereact/progressbar';
import { money } from '../../utils/format';
import { STATUS_COLOR, budgetStatus, usedPercent } from '../../utils/budget';
import type { BudgetItem } from '../../types';

interface BudgetRowProps {
  item: BudgetItem;
  /** Em "Sem categoria" (que não pode ser orçada) abre a categorização das despesas. */
  onEdit?: (item: BudgetItem) => void;
}

function Dot({ color }: { color: string }) {
  return <span aria-hidden style={{ width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0 }} />;
}

/** Categoria orçada: gasto x orçado, barra e quanto resta; sem orçamento: só o gasto e "Definir". */
export function BudgetRow({ item, onEdit }: BudgetRowProps) {
  const status = budgetStatus(item);

  if (status === null || item.budget == null || item.remaining == null) {
    return (
      <div className="expense-row budget-row">
        <div className="info">
          <div className="desc" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Dot color={item.categoryColor} /><span className="budget-name">{item.categoryName}</span>
          </div>
          <div className="meta">{item.spent ? `Gasto ${money(item.spent)}` : 'Nada gasto neste mês'}</div>
        </div>
        {onEdit && (
          item.categoryId == null ? (
            <Button label="Categorizar" icon="pi pi-tags" text size="small" onClick={() => onEdit(item)}
              aria-label="Categorizar despesas sem categoria" />
          ) : (
            <Button label="Definir" icon="pi pi-plus" text size="small" onClick={() => onEdit(item)}
              aria-label={`Definir orçamento de ${item.categoryName}`} />
          )
        )}
      </div>
    );
  }

  const over = item.remaining < 0;
  return (
    <button type="button" className="expense-row budget-row budget-row-button" onClick={() => onEdit?.(item)}
      aria-label={`Editar orçamento de ${item.categoryName}`}>
      <div className="budget-line">
        <span className="desc" style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <Dot color={item.categoryColor} /><span className="budget-name">{item.categoryName}</span>
        </span>
        <span className="budget-of"><strong>{money(item.spent)}</strong> de {money(item.budget)}</span>
      </div>
      <ProgressBar value={usedPercent(item)} showValue={false} color={STATUS_COLOR[status]}
        style={{ height: 8, width: '100%' }} aria-label={`${Math.round(usedPercent(item))}% usado`} />
      <div className="meta" style={{ color: over ? 'var(--color-out)' : undefined, fontWeight: over ? 600 : undefined }}>
        {over ? `Passou ${money(-item.remaining)}` : `Restam ${money(item.remaining)}`}
      </div>
    </button>
  );
}
