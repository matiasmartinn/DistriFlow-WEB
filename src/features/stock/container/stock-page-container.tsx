import { useState } from 'react';

import { Pagination } from 'shared/components/pagination';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { Modal } from 'shared/components/modal';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { ProductWithStockDto } from 'shared/models/api-models';
import { useAuthStore } from 'store/auth-store';

import { StockManagementForm } from '../components';
import { useStock } from '../hooks/use-stock';

export function StockPageContainer() {
  const isAdministrator = useAuthStore((state) => state.user?.role === 'Administrator');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const stock = useStock({ page, pageSize });
  const [selectedProduct, setSelectedProduct] = useState<ProductWithStockDto | null>(null);

  const stockColumns: DataTableColumn<ProductWithStockDto>[] = [
    {
      header: 'Producto',
      render: (product) => (
        <span className="stacked-cell">
          <strong>{product.name}</strong>
          <small>{product.status === 'Discontinued' ? 'Discontinuado' : 'Activo'}</small>
        </span>
      ),
    },
    { header: 'SKU', render: (product) => product.sku || 'Sin código' },
    { header: 'Disponible', render: (product) => `${product.available} ${product.saleUnit}` },
    {
      header: 'Estado',
      render: (product) => <StatusBadge status={product.available < 0 ? 'NegativeStock' : product.available === 0 ? 'EmptyStock' : 'Available'} />,
    },
    ...(isAdministrator
      ? [
          {
            header: 'Acciones',
            render: (product: ProductWithStockDto) => (
              <button
                className="button button-secondary button-small"
                type="button"
                onClick={() => setSelectedProduct(product)}
              >
                Gestionar
              </button>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <PageCard
        title="Existencias actuales"
        description={
          isAdministrator
            ? 'Ingresá mercadería o ajustá la cantidad real por producto.'
            : 'Vista de solo lectura.'
        }
      >
        <QueryState
          error={stock.error}
          isEmpty={!stock.data?.items.length}
          isLoading={stock.isLoading}
          emptyTitle="No hay stock para mostrar"
          emptyDescription="Las existencias aparecerán cuando haya productos en el catálogo."
        >
          <DataTable columns={stockColumns} data={stock.data?.items ?? []} getRowKey={(item) => item.id} />
        </QueryState>
        <Pagination page={page} pageSize={pageSize} totalCount={stock.data?.totalCount}
          totalPages={stock.data?.totalPages} isLoading={stock.isFetching}
          onPageChange={setPage} onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} />
      </PageCard>
      {selectedProduct ? (
        <Modal
          title={`Gestionar stock · ${selectedProduct.name}`}
          description={`SKU: ${selectedProduct.sku || 'Sin código'}`}
          onClose={() => setSelectedProduct(null)}
        >
          <StockManagementForm
            product={selectedProduct}
            onCancel={() => setSelectedProduct(null)}
            onSuccess={() => setSelectedProduct(null)}
          />
        </Modal>
      ) : null}
    </>
  );
}
