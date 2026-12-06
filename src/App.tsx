import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { ToastHost } from './components/ToastHost';
import { DashboardPage } from './pages/DashboardPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { ImportPage } from './pages/ImportPage';
import { IncomesPage } from './pages/IncomesPage';
import { InvestmentsPage } from './pages/InvestmentsPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <>
      <ToastHost />
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/despesas" element={<ExpensesPage />} />
          <Route path="/despesas/importar" element={<ImportPage />} />
          <Route path="/receitas" element={<IncomesPage />} />
          <Route path="/investimentos" element={<InvestmentsPage />} />
          <Route path="/configuracoes" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}
