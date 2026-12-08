import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ConfirmDialog } from 'primereact/confirmdialog';
import { TabPanel, TabView } from 'primereact/tabview';
import { ExpenseListTab } from '../components/expense/ExpenseListTab';
import { BudgetTab } from '../components/budget/BudgetTab';
import { monthFromParam } from '../utils/format';

/** Despesas: a lista do mês e o orçamento previsto por categoria, com o mesmo mês nas duas abas. */
export function ExpensesPage() {
  const [params] = useSearchParams();
  const [month, setMonth] = useState(() => monthFromParam(params.get('month')));

  return (
    <section>
      <ConfirmDialog />
      <h1 className="page-title">Despesas</h1>
      <TabView className="expenses-tabs">
        <TabPanel header="Executado"><ExpenseListTab month={month} onMonthChange={setMonth} /></TabPanel>
        <TabPanel header="Orçamento"><BudgetTab month={month} onMonthChange={setMonth} /></TabPanel>
      </TabView>
    </section>
  );
}
