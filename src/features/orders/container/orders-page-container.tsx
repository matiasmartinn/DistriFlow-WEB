import { useState } from 'react';

import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { OrderListItemDto } from 'shared/models/api-models';
import { formatDate, formatMoney, shortId } from 'shared/utils/formatters';

import { useOrders } from '../hooks/use-orders';

const columns: DataTableColumn<OrderListItemDto>[] = [
  { header: 'Pedido', render: (order) => <strong>{shortId(order.id)}</strong> },
  { header: 'Cliente', render: (order) => order.customerName },
  { header: 'Total', render: (order) => formatMoney(order.total) },
  { header: 'Fecha', render: (order) => formatDate(order.startedAtUtc) },
  { header: 'Responsable', render: (order) => order.salesRepName },
  { header: 'Líneas', render: (order) => order.lineCount },
  { header: 'Estado', render: (order) => <StatusBadge status={order.status} /> },
];

export function OrdersPageContainer() {
  const [status, setStatus] = useState('');
  const orders = useOrders(status);

  return (
    <PageCard
      title="Pedidos registrados"
      description="El backend limita automáticamente a SalesRep a sus propios pedidos."
      actions={
        <select className="compact-select" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Todos los estados</option>
          <option value="Draft">Borrador</option>
          <option value="Confirmed">Confirmado</option>
          <option value="Cancelled">Cancelado</option>
        </select>
      }
    >
      <QueryState
        error={orders.error}
        isEmpty={!orders.data?.items.length}
        isLoading={orders.isLoading}
        emptyTitle="No hay pedidos para mostrar"
        emptyDescription="Probá otro estado o iniciá un pedido desde el flujo correspondiente."
      >
        <DataTable columns={columns} data={orders.data?.items ?? []} getRowKey={(item) => item.id} />
      </QueryState>
    </PageCard>
  );
}
