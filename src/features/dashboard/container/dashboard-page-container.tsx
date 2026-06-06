import { Link } from 'react-router-dom';

import { PATHS } from 'app/router/paths';
import { MetricCard } from 'shared/components/metric-card';
import { PageCard } from 'shared/layout';
import { useAuthStore } from 'store/auth-store';

export function DashboardPageContainer() {
  const user = useAuthStore((state) => state.user);
  const isAdministrator = user?.role === 'Administrator';

  return (
    <>
      <section className="metrics-grid">
        <MetricCard label="Pedidos del día" value="—" detail="Sin endpoint de métricas disponible" tone="accent" />
        <MetricCard label="Clientes activos" value="—" detail="Consultá el listado de clientes" />
        <MetricCard label="Stock en cero" value="—" detail="Consultá existencias en Stock" />
      </section>
      <PageCard title="Accesos rápidos" description="Atajos a los módulos disponibles para tu rol.">
        <div className="quick-links">
          <Link to={PATHS.app.orders}>Ver pedidos</Link>
          <Link to={PATHS.app.products}>Consultar productos</Link>
          <Link to={PATHS.app.stock}>Revisar stock</Link>
          <Link to={PATHS.app.customers}>Ver clientes</Link>
          {isAdministrator ? <Link to={PATHS.app.users}>Gestionar usuarios</Link> : null}
        </div>
      </PageCard>
      <PageCard title="Alcance actual" description="Esta vista evita inventar indicadores que el backend todavía no expone.">
        <p className="muted-copy">
          Los datos operativos reales están disponibles en los módulos. Las métricas del dashboard
          quedan como base visual hasta contar con endpoints específicos.
        </p>
      </PageCard>
    </>
  );
}
