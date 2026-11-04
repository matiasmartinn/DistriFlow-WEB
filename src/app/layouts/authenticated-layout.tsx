import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import { queryClient } from 'app/api';
import { RealtimeProvider } from 'app/realtime/realtime-provider';
import { PATHS } from 'app/router/paths';
import { useCurrentUser } from 'features/auth/hooks/use-current-user';
import { ProfileForm } from 'features/auth/components/profile-form';
import { Modal } from 'shared/components/modal';
import { useAuthStore } from 'store/auth-store';

const navigation = [
  { label: 'Dashboard', path: PATHS.app.dashboard, short: 'IN' },
  { label: 'Productos', path: PATHS.app.products, short: 'PR' },
  { label: 'Stock', path: PATHS.app.stock, short: 'ST' },
  { label: 'Clientes', path: PATHS.app.customers, short: 'CL' },
  {
    label: 'Listas de precios',
    path: PATHS.app.priceLists,
    short: 'LP',
    administratorOnly: true,
  },
  { label: 'Pedidos', path: PATHS.app.orders, short: 'PE' },
  { label: 'Usuarios', path: PATHS.app.users, short: 'US', administratorOnly: true },
  { label: 'Configuración', path: PATHS.app.settings, short: 'CF', administratorOnly: true },
];

const roleLabel = {
  Administrator: 'Administrador',
  SalesRep: 'Preventista',
};

export function AuthenticatedLayout() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const navigate = useNavigate();
  const storedUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const clearSession = useAuthStore((state) => state.clearSession);
  const { data: currentUser } = useCurrentUser();
  const user = currentUser ?? storedUser;

  useEffect(() => {
    if (currentUser) {
      setUser(currentUser);
    }
  }, [currentUser, setUser]);

  const handleLogout = () => {
    clearSession();
    queryClient.clear();
    navigate(PATHS.public.login, { replace: true });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink className="sidebar-brand" to={PATHS.app.dashboard}>
          <span className="brand-mark brand-mark-small">DF</span>
          <span>DistriFlow</span>
        </NavLink>
        <nav className="sidebar-nav" aria-label="Navegación principal">
          {navigation
            .filter((item) => !item.administratorOnly || user?.role === 'Administrator')
            .map((item) => (
              <NavLink
                key={item.path}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                to={item.path}
              >
                <span className="nav-icon">{item.short}</span>
                <span>{item.path === PATHS.app.orders && user?.role === 'SalesRep' ? 'Mis pedidos' : item.label}</span>
              </NavLink>
            ))}
        </nav>
        <div className="sidebar-footer">
          <span>Sesión protegida por tenant</span>
          <strong>{user?.distributorName || 'DistriFlow'}</strong>
          <button className="button button-sidebar" type="button" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div>
            <span className="topbar-label">Distribuidora</span>
            <strong>{user?.distributorName || 'Cargando sesión...'}</strong>
          </div>
          <div className="topbar-user">
            <button className="button button-secondary button-small" type="button" onClick={() => setIsProfileOpen(true)}>
              Mi perfil
            </button>
            <span className="avatar">{user?.name?.slice(0, 2).toUpperCase() || 'DF'}</span>
            <div>
              <strong>{user?.name || user?.email || 'Usuario'}</strong>
              <span>{user?.role ? roleLabel[user.role] : ''}</span>
            </div>
          </div>
        </header>
        {isProfileOpen ? (
          <Modal title="Mi perfil" description="Actualizá el nombre que se muestra en el sistema." onClose={() => setIsProfileOpen(false)}>
            <ProfileForm onClose={() => setIsProfileOpen(false)} />
          </Modal>
        ) : null}
        <div className="content-area">
          <RealtimeProvider><Outlet /></RealtimeProvider>
        </div>
      </div>
    </div>
  );
}
