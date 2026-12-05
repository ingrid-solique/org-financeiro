import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { ToastHost } from './components/ToastHost';
import { DashboardPage } from './pages/DashboardPage';
import { FixedExpensesPage } from './pages/FixedExpensesPage';
import { VariableExpensesPage } from './pages/VariableExpensesPage';
import { IncomesPage } from './pages/IncomesPage';
import { InvestmentsPage } from './pages/InvestmentsPage';

export default function App() {
  return (
    <>
      <ToastHost />
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/fixas" element={<FixedExpensesPage />} />
          <Route path="/variaveis" element={<VariableExpensesPage />} />
          <Route path="/receitas" element={<IncomesPage />} />
          <Route path="/investimentos" element={<InvestmentsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}
