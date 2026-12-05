import { useState } from 'react';
import { Button } from 'primereact/button';
import { confirmDialog } from 'primereact/confirmdialog';
import { AllocationDialog } from './AllocationDialog';
import { GoalCard } from './GoalCard';
import { GoalDialog } from './GoalDialog';
import { notify } from '../ToastHost';
import { useGoals } from '../../hooks/useGoals';
import { usePortfolio } from '../../hooks/usePortfolio';
import { createGoal, deleteGoal, saveAllocations, updateGoal } from '../../api/goals';
import { usedByOtherGoals } from '../../utils/goals';
import type { AllocationValues, Goal, GoalValues } from '../../types';

/** Metas: valor alvo e prazo, financiadas por um ou mais títulos da carteira. */
export function GoalsTab() {
  const { goals, loading, refresh } = useGoals();
  const { portfolio } = usePortfolio();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [linkId, setLinkId] = useState<number | null>(null);

  const linkTarget = goals.find((g) => g.id === linkId) ?? null;

  function openForm(goal: Goal | null) { setEditing(goal); setFormOpen(true); }

  async function save(values: GoalValues) {
    if (editing) await updateGoal(editing.id, values); else await createGoal(values);
    notify({ severity: 'success', summary: 'Meta salva', detail: values.name });
    await refresh();
  }

  async function link(goal: Goal, values: AllocationValues[]) {
    await saveAllocations(goal.id, values);
    notify({ severity: 'success', summary: 'Títulos da meta atualizados', detail: goal.name });
    await refresh();
  }

  function remove(goal: Goal) {
    confirmDialog({
      message: `Excluir a meta "${goal.name}"? Os títulos continuam na carteira.`,
      header: 'Confirmar exclusão', icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Excluir', rejectLabel: 'Cancelar', acceptClassName: 'p-button-danger',
      accept: async () => {
        try {
          await deleteGoal(goal.id);
          notify({ severity: 'info', summary: 'Meta excluída', detail: goal.name });
          await refresh();
        } catch { /* o interceptor já mostrou o erro */ }
      },
    });
  }

  return (
    <div>
      <div className="toolbar">
        <strong>Metas ({goals.length})</strong>
        <Button label="Nova meta" icon="pi pi-plus" onClick={() => openForm(null)} />
      </div>
      {loading ? (
        <p style={{ color: 'var(--color-text-soft)', textAlign: 'center', padding: 32 }}>Carregando…</p>
      ) : goals.length === 0 ? (
        <div className="empty-state card">
          <i className="pi pi-flag" />
          <p>Nenhuma meta. Crie a primeira.</p>
          <Button label="Nova meta" size="small" onClick={() => openForm(null)} />
        </div>
      ) : (
        <div className="row-list">
          {goals.map((g) => <GoalCard key={g.id} goal={g} onLink={(x) => setLinkId(x.id)} onEdit={openForm} onDelete={remove} />)}
        </div>
      )}
      <GoalDialog visible={formOpen} editing={editing} onHide={() => setFormOpen(false)} onSave={save} />
      <AllocationDialog goal={linkTarget} investments={portfolio?.items ?? []}
        usedByOthers={linkTarget ? usedByOtherGoals(goals, linkTarget.id) : {}} onHide={() => setLinkId(null)} onSave={link} />
    </div>
  );
}
