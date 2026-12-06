import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SelectButton } from 'primereact/selectbutton';
import { Button } from 'primereact/button';
import { MonthSelector } from '../components/MonthSelector';
import { BalanceCard } from '../components/dashboard/BalanceCard';
import { FlowCards } from '../components/dashboard/FlowCards';
import { CategoryBreakdown } from '../components/dashboard/CategoryBreakdown';
import { useDashboard } from '../hooks/useDashboard';
import { currentMonth } from '../utils/format';
import type { DashboardView } from '../types';

const VIEW_KEY = 'dashboard.view';
const VIEW_OPTIONS: { label: string; value: DashboardView }[] = [
  { label: 'Caixa', value: 'CASH' },
  { label: 'Competência', value: 'COMPETENCE' },
];
const VIEW_HINT: Record<DashboardView, string> = {
  CASH: 'O que você paga neste mês: a fatura do cartão entra no mês do vencimento.',
  COMPETENCE: 'O que você gastou neste mês: compras pela data, mesmo que paguem depois.',
};

function savedView(): DashboardView {
  return localStorage.getItem(VIEW_KEY) === 'COMPETENCE' ? 'COMPETENCE' : 'CASH';
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [month, setMonth] = useState(currentMonth());
  const [view, setView] = useState<DashboardView>(savedView);
  const { data, loading } = useDashboard(month, view);
  const empty = !loading && !!data && data.income.total === 0 && data.expense.total === 0;

  function changeView(next: DashboardView) {
    setView(next);
    localStorage.setItem(VIEW_KEY, next);
  }

  return (
    <section>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-sub">{VIEW_HINT[view]}</p>
      <div className="toolbar">
        <MonthSelector month={month} onChange={setMonth} />
        <SelectButton value={view} options={VIEW_OPTIONS} allowEmpty={false} aria-label="Visão do mês"
          className="dashboard-view" onChange={(e) => e.value && changeView(e.value as DashboardView)} />
      </div>

      {empty ? (
        <div className="empty-state card">
          <i className="pi pi-chart-bar" />
          <p>Nada lançado neste mês. Cadastre uma receita ou uma despesa.</p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button label="Nova receita" size="small" outlined onClick={() => navigate(`/receitas?month=${month}`)} />
            <Button label="Nova despesa" size="small" onClick={() => navigate(`/despesas?month=${month}`)} />
          </div>
        </div>
      ) : (
        <>
          <BalanceCard data={data} loading={loading} />
          <FlowCards data={data} loading={loading}
            onOpenIncomes={() => navigate(`/receitas?month=${month}`)}
            onOpenExpenses={() => navigate(`/despesas?month=${month}`)} />
          {data && <CategoryBreakdown items={data.byCategory} />}
        </>
      )}
    </section>
  );
}
