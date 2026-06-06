import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { CustomerDto } from 'shared/models/api-models';
import { shortId } from 'shared/utils/formatters';

import { useCustomers } from '../hooks/use-customers';

const columns: DataTableColumn<CustomerDto>[] = [
  { header: 'Cliente', render: (customer) => <strong>{customer.name}</strong> },
  {
    header: 'Contacto',
    render: (customer) => (
      <span className="stacked-cell">
        <span>{customer.email}</span>
        <small>{customer.phone}</small>
      </span>
    ),
  },
  { header: 'Dirección', render: (customer) => customer.street || 'Sin dirección' },
  {
    header: 'Lista de precios',
    render: (customer) => (customer.priceListId ? shortId(customer.priceListId) : 'Precio base'),
  },
  { header: 'Estado', render: (customer) => <StatusBadge status={customer.status} /> },
];

export function CustomersPageContainer() {
  const customers = useCustomers();

  return (
    <PageCard title="Cartera de clientes" description="Contacto, lista asignada y estado operativo.">
      <QueryState
        error={customers.error}
        isEmpty={!customers.data?.length}
        isLoading={customers.isLoading}
        emptyTitle="Todavía no hay clientes"
        emptyDescription="Los clientes creados en la distribuidora aparecerán acá."
      >
        <DataTable columns={columns} data={customers.data ?? []} getRowKey={(item) => item.id} />
      </QueryState>
    </PageCard>
  );
}
