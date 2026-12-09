import { useCallback, useState } from 'react';
import { Button } from 'primereact/button';
import { MonthSelector } from '../MonthSelector';
import { notify } from '../ToastHost';
import { BudgetEditDialog } from './BudgetEditDialog';
import { BudgetRow } from './BudgetRow';
import { BudgetSuggestionDialog } from './BudgetSuggestionDialog';
import { BudgetSummary } from './BudgetSummary';
import { UncategorizedDialog } from './UncategorizedDialog';
import { useBudget } from '../../hooks/useBudget';
import { applyBudget, categorizeExpenses, setBudget } from '../../api/budgets';
import { usedPercent } from '../../utils/budget';
import type { BudgetItem, ExpenseKind } from '../../types';

interface BudgetTabProps {
  month: string;
  onMonthChange: (month: string) => void;
}

/** Orçamento previsto: quanto cabe em cada categoria no mês e quanto já foi pago (visão de caixa). */
export function BudgetTab({ month, onMonthChange }: BudgetTabProps) {
  const { budget, loading, replace } = useBudget(month);
  const [editing, setEditing] = useState<BudgetItem | null>(null);
  const [suggesting, setSuggesting] = useState(false);
  const [categorizing, setCategorizing] = useState(false);
  const items = budget?.items ?? [];
  // as mais apertadas primeiro; sem orçamento pelo que já foi gasto
  const budgeted = items.filter((i) => i.budget != null)
    .sort((a, b) => usedPercent(b) - usedPercent(a) || (a.remaining ?? 0) - (b.remaining ?? 0));
  const unbudgeted = items.filter((i) => i.budget == null).sort((a, b) => b.spent - a.spent);

  async function save(item: BudgetItem, amount: number, onlyThisMonth: boolean) {
    if (item.categoryId == null) return;
    replace(await setBudget(item.categoryId, month, amount, onlyThisMonth));
    notify({ severity: amount ? 'success' : 'info', summary: amount ? 'Orçamento salvo' : 'Orçamento removido',
      detail: item.categoryName });
  }

  async function apply(values: { categoryId: number; amount: number }[]) {
    replace(await applyBudget(month, values));
    notify({ severity: 'success', summary: 'Orçamento aplicado', detail: `${values.length} categorias` });
  }

  async function categorize(values: { kind: ExpenseKind; id: number; categoryId: number }[]) {
    replace(await categorizeExpenses(month, values));
    notify({ severity: 'success', summary: 'Despesas categorizadas', detail: `${values.length} ${values.length === 1 ? 'despesa' : 'despesas'}` });
  }

  const hideSuggestions = useCallback(() => setSuggesting(false), []);
  const hideCategorizing = useCallback(() => setCategorizing(false), []);
  const edit = (item: BudgetItem) => setEditing(item);

  return (
    <>
      <div className="toolbar">
        <MonthSelector month={month} onChange={onMonthChange} />
        <Button label="Sugerir valores" icon="pi pi-sparkles" outlined onClick={() => setSuggesting(true)} />
      </div>
      <BudgetSummary totals={budget?.totals ?? null} loading={loading} />

      {loading && !budget ? null : budgeted.length === 0 ? (
        <div className="card empty-state" style={{ padding: '28px 16px' }}>
          <i className="pi pi-chart-pie" />
          <p style={{ margin: 0 }}>Nenhum orçamento definido. Escolha uma categoria abaixo ou use “Sugerir valores”.</p>
        </div>
      ) : (
        <div className="row-list">
          {budgeted.map((item) => <BudgetRow key={item.categoryId} item={item} onEdit={edit} />)}
        </div>
      )}

      {unbudgeted.length > 0 && (
        <>
          <div className="budget-section-title">Sem orçamento</div>
          <div className="row-list">
            {unbudgeted.map((item) => (
              <BudgetRow key={item.categoryId ?? 'none'} item={item}
                onEdit={item.categoryId == null ? () => setCategorizing(true) : edit} />
            ))}
          </div>
        </>
      )}

      <BudgetEditDialog item={editing} month={month} onHide={() => setEditing(null)} onSave={save} />
      <BudgetSuggestionDialog visible={suggesting} month={month} current={items}
        onHide={hideSuggestions} onApply={apply} />
      <UncategorizedDialog visible={categorizing} month={month} onHide={hideCategorizing} onSave={categorize} />
    </>
  );
}
