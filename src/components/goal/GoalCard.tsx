import { useRef } from 'react';
import { Button } from 'primereact/button';
import { Menu } from 'primereact/menu';
import { ProgressBar } from 'primereact/progressbar';
import type { MenuItem } from 'primereact/menuitem';
import { GoalAllocations } from './GoalAllocations';
import { MonthlySuggestionBox } from './MonthlySuggestionBox';
import { formatDate, money, percent } from '../../utils/format';
import { deadlineText, monthlySuggestion } from '../../utils/goals';
import type { Goal } from '../../types';

interface GoalCardProps {
  goal: Goal;
  onLink: (goal: Goal) => void;
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
}

export function GoalCard({ goal, onLink, onEdit, onDelete }: GoalCardProps) {
  const menu = useRef<Menu>(null);
  const items: MenuItem[] = [
    { label: 'Editar meta', icon: 'pi pi-pencil', command: () => onEdit(goal) },
    { label: 'Excluir', icon: 'pi pi-trash', command: () => onDelete(goal) },
  ];
  const bar = Math.min(100, Math.max(0, goal.percentDone));
  const suggestion = monthlySuggestion(goal);

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{goal.name}</div>
          <div style={{ fontSize: 13, color: 'var(--color-text-soft)' }}>
            até {formatDate(goal.targetDate)} · {deadlineText(goal.targetDate)}
          </div>
        </div>
        <Button icon="pi pi-ellipsis-v" text rounded aria-label={`Mais ações de ${goal.name}`}
          onClick={(e) => menu.current?.toggle(e)} aria-haspopup />
        <Menu model={items} popup ref={menu} />
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, margin: '14px 0 8px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 24, fontWeight: 700 }}>{money(goal.currentAmount)}</span>
        <span style={{ fontSize: 13, color: 'var(--color-text-soft)' }}>de {money(goal.targetAmount)}</span>
      </div>
      <ProgressBar value={bar} showValue={false} style={{ height: 8 }} aria-label={`Progresso de ${goal.name}`} />
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13, marginTop: 6, flexWrap: 'wrap' }}>
        <strong style={{ color: goal.reached ? 'var(--color-in)' : undefined }}>
          {goal.reached ? 'Meta atingida' : `${percent(goal.percentDone)} concluído`}
        </strong>
        {!goal.reached && <span style={{ color: 'var(--color-text-soft)' }}>faltam {money(goal.missingAmount)}</span>}
      </div>

      {suggestion && <div style={{ marginTop: 10 }}><MonthlySuggestionBox suggestion={suggestion} /></div>}
      {!goal.reached && !suggestion && (
        <small style={{ display: 'block', marginTop: 10, color: 'var(--color-out)' }}>
          O prazo já passou. Edite a meta para definir um novo prazo.
        </small>
      )}

      <GoalAllocations goal={goal} />

      <div style={{ marginTop: 12 }}>
        <Button label="Vincular títulos" icon="pi pi-link" size="small" outlined style={{ whiteSpace: 'nowrap' }}
          onClick={() => onLink(goal)} />
      </div>
    </div>
  );
}
