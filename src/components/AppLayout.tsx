import { NavLink, Outlet } from 'react-router-dom';
import logoFull from '../assets/brand/nexo-header-completo.png';
import logoCompact from '../assets/brand/nexo-header-compacto.png';

interface NavEntry {
  to: string;
  label: string;
  /** Rótulo da barra inferior no celular, quando o completo não cabe. */
  shortLabel?: string;
  icon: string;
}

const NAV: NavEntry[] = [
  { to: '/', label: 'Dashboard', icon: 'pi pi-home' },
  { to: '/despesas', label: 'Despesas', icon: 'pi pi-credit-card' },
  { to: '/receitas', label: 'Receitas', icon: 'pi pi-arrow-down-left' },
  { to: '/investimentos', label: 'Investimentos', icon: 'pi pi-chart-line' },
  { to: '/configuracoes', label: 'Configurações', shortLabel: 'Ajustes', icon: 'pi pi-cog' },
];

function NavItems() {
  return (
    <>
      {NAV.map((entry) => (
        <NavLink
          key={entry.to}
          to={entry.to}
          end={entry.to === '/'}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <i className={entry.icon} />
          <span>{entry.label}</span>
        </NavLink>
      ))}
    </>
  );
}

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Navegação principal">
      {NAV.map((entry) => (
        <NavLink
          key={entry.to}
          to={entry.to}
          end={entry.to === '/'}
          className={({ isActive }) => (isActive ? 'active' : '')}
          aria-label={entry.label}
        >
          <i className={entry.icon} />
          <span>{entry.shortLabel ?? entry.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export function AppLayout() {
  return (
    <div className="app">
      <aside className="sidebar">
        <NavLink to="/" className="brand" aria-label="Nexo, ir para o Dashboard">
          <img src={logoFull} alt="Nexo Finanças Pessoais" width={144} height={56} />
        </NavLink>
        <NavItems />
      </aside>
      <main className="app-main">
        <header className="mobile-header">
          <NavLink to="/" aria-label="Nexo, ir para o Dashboard">
            <img src={logoCompact} alt="Nexo" width={75} height={28} />
          </NavLink>
        </header>
        <div className="app-content">
          <Outlet />
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
