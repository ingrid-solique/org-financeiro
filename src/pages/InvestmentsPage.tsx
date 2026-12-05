import { ConfirmDialog } from 'primereact/confirmdialog';
import { TabPanel, TabView } from 'primereact/tabview';
import { GoalsTab } from '../components/goal/GoalsTab';
import { PortfolioTab } from '../components/investment/PortfolioTab';

/** Investimentos: a carteira de títulos e as metas que ela financia. */
export function InvestmentsPage() {
  return (
    <section>
      <ConfirmDialog />
      <h1 className="page-title">Investimentos</h1>
      <p className="page-sub">Renda fixa: saldo, aportes, rendimento e metas.</p>
      <TabView>
        <TabPanel header="Carteira"><PortfolioTab /></TabPanel>
        <TabPanel header="Metas"><GoalsTab /></TabPanel>
      </TabView>
    </section>
  );
}
