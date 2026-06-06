import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { QueryState } from 'shared/components/query-state';
import { PageCard } from 'shared/layout';
import type { PriceListDto } from 'shared/models/api-models';

import { usePriceLists } from '../hooks/use-price-lists';

const columns: DataTableColumn<PriceListDto>[] = [
  { header: 'Nombre', render: (priceList) => <strong>{priceList.name}</strong> },
  { header: 'Productos con precio especial', render: (priceList) => priceList.productPrices.length },
  { header: 'Fallback', render: () => 'Usa precio base cuando no hay precio especial' },
];

export function PriceListsPageContainer() {
  const priceLists = usePriceLists();

  return (
    <PageCard title="Listas configuradas" description="Precios especiales reutilizables entre clientes.">
      <QueryState
        error={priceLists.error}
        isEmpty={!priceLists.data?.length}
        isLoading={priceLists.isLoading}
        emptyTitle="Todavía no hay listas de precios"
        emptyDescription="Las listas creadas aparecerán acá."
      >
        <DataTable columns={columns} data={priceLists.data ?? []} getRowKey={(item) => item.id} />
      </QueryState>
    </PageCard>
  );
}
