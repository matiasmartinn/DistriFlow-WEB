import { useState } from 'react';

import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { ProductWithStockDto } from 'shared/models/api-models';
import { formatMoney } from 'shared/utils/formatters';

import { useProducts } from '../hooks/use-products';

const columns: DataTableColumn<ProductWithStockDto>[] = [
  { header: 'SKU', render: (product) => product.sku || 'Sin código' },
  { header: 'Producto', render: (product) => <strong>{product.name}</strong> },
  { header: 'Unidad', render: (product) => product.saleUnit },
  { header: 'Precio base', render: (product) => formatMoney(product.basePrice) },
  { header: 'Stock disponible', render: (product) => `${product.available} ${product.saleUnit}` },
  { header: 'Estado', render: (product) => <StatusBadge status={product.status} /> },
];

export function ProductsPageContainer() {
  const [searchText, setSearchText] = useState('');
  const products = useProducts(searchText);

  return (
    <PageCard
      title="Catálogo"
      description="El stock se muestra junto al producto usando el listado integrado del backend."
      actions={
        <input
          className="search-input"
          placeholder="Buscar por nombre o SKU"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
      }
    >
      <QueryState
        error={products.error}
        isEmpty={!products.data?.items.length}
        isLoading={products.isLoading}
        emptyTitle="Todavía no hay productos"
        emptyDescription="El catálogo aparecerá acá cuando se creen productos."
      >
        <DataTable columns={columns} data={products.data?.items ?? []} getRowKey={(item) => item.id} />
      </QueryState>
    </PageCard>
  );
}
