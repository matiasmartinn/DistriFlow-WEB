import { Link } from 'react-router-dom';

import { PATHS } from 'app/router/paths';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { EmptyState } from 'shared/components/empty-state';
import { MetricCard } from 'shared/components/metric-card';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { OrderListItemDto } from 'shared/models/api-models';
import { formatMoney } from 'shared/utils/formatters';
import { useAuthStore } from 'store/auth-store';

import { useDashboard } from '../hooks/use-dashboard';

export function DashboardPageContainer() {
  const isAdministrator = useAuthStore((state) => state.user?.role === 'Administrator');
  const summary = useDashboard();
  const data = summary.data;
  const createdTodayLink = `${PATHS.app.orders}?${new URLSearchParams({ dateFrom: data?.today ?? '', dateTo: data?.today ?? '' })}`;
  const confirmedTodayLink = `${createdTodayLink}&status=Confirmed&dateField=Confirmed`;
  const columns: DataTableColumn<OrderListItemDto>[] = [
    { header: 'Pedido', render: (order) => <strong>{order.orderNumber}</strong> },
    { header: 'Cliente', render: (order) => order.customerName },
    { header: 'Responsable', render: (order) => order.salesRepName },
    { header: 'Creación', render: (order) => new Intl.DateTimeFormat('es-AR', {
      dateStyle: 'short', timeStyle: 'short', timeZone: data?.timeZone,
    }).format(new Date(order.createdAtUtc)) },
    { header: 'Estado', render: (order) => <StatusBadge status={order.status} /> },
    { header: 'Total', render: (order) => formatMoney(order.total) },
    { header: 'Acción', render: (order) => (
      <Link className="button button-secondary button-small" to={`${PATHS.app.orders}?orderId=${encodeURIComponent(order.id)}`}>
        {order.status === 'Draft' ? 'Continuar borrador' : 'Ver detalle'}
      </Link>
    ) },
  ];

  return (
    <>
      <QueryState isLoading={summary.isLoading} error={summary.error} isEmpty={!data}
        emptyTitle="Resumen no disponible" emptyDescription="Volvé a intentar para consultar tus pedidos.">
        {data ? (
          <>
            <p className="muted-copy">{isAdministrator ? 'Pedidos de la distribuidora' : 'Tus pedidos'} · {new Intl.DateTimeFormat('es-AR', {
              dateStyle: 'long', timeZone: 'UTC',
            }).format(new Date(`${data.today}T12:00:00Z`))} · Horario de la distribuidora</p>
            <section className="metrics-grid" aria-label="Resumen de pedidos">
              <Link className="dashboard-metric-link" to={createdTodayLink} aria-label={`Pedidos creados hoy: ${data.createdToday}. Ver pedidos del día`}>
                <MetricCard label="Pedidos creados hoy" value={String(data.createdToday)} detail="Ver pedidos del día" tone="accent" />
              </Link>
              <Link className="dashboard-metric-link" to={`${PATHS.app.orders}?status=Draft`} aria-label={`Borradores actuales: ${data.draftCount}. Continuar pedidos sin confirmar`}>
                <MetricCard label="Borradores actuales" value={String(data.draftCount)} detail="Continuar pedidos sin confirmar" />
              </Link>
              <Link className="dashboard-metric-link" to={confirmedTodayLink} aria-label={`Confirmados hoy: ${data.confirmedToday}. Ver pedidos confirmados`}>
                <MetricCard label="Confirmados hoy" value={String(data.confirmedToday)} detail="Excluye pedidos cancelados" tone="success" />
              </Link>
            </section>
            <PageCard title={isAdministrator ? 'Últimos pedidos de la distribuidora' : 'Mis últimos pedidos'}
              description="Los 10 pedidos más recientes, ordenados por fecha de creación.">
              {data.recentOrders.length ? (
                <DataTable columns={columns} data={data.recentOrders} getRowKey={(order) => order.id} />
              ) : (
                <EmptyState title="Todavía no hay pedidos" description="Creá un pedido para comenzar a trabajar." />
              )}
            </PageCard>
          </>
        ) : null}
      </QueryState>
      {summary.error ? <button className="button button-secondary" type="button" disabled={summary.isFetching}
        onClick={() => void summary.refetch()}>Volver a intentar</button> : null}
      <PageCard title="Accesos rápidos" description="Acciones y módulos disponibles para tu rol.">
        <div className="quick-links">
          <Link to={`${PATHS.app.orders}?new=1`}>Nuevo pedido</Link>
          <Link to={PATHS.app.orders}>{isAdministrator ? 'Ver pedidos' : 'Ver mis pedidos'}</Link>
          <Link to={PATHS.app.products}>Consultar productos</Link>
          <Link to={PATHS.app.stock}>Revisar stock</Link>
          <Link to={PATHS.app.customers}>Ver clientes</Link>
          {isAdministrator ? <Link to={PATHS.app.users}>Gestionar usuarios</Link> : null}
        </div>
      </PageCard>
    </>
  );
}
