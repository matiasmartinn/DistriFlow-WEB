import { useState } from 'react';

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
  const stock = useStock();
  const [selectedProduct, setSelectedProduct] = useState<ProductWithStockDto | null>(null);

  const closeModal = () => {
    setSelectedProduct(null);
  };

  const columns: DataTableColumn<ProductWithStockDto>[] = [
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
      render: (product) => <StatusBadge status={product.available === 0 ? 'EmptyStock' : 'Available'} />,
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
          <DataTable columns={columns} data={stock.data?.items ?? []} getRowKey={(item) => item.id} />
        </QueryState>
      </PageCard>
      {selectedProduct ? (
        <Modal
          title={`Gestionar stock · ${selectedProduct.name}`}
          description={`SKU: ${selectedProduct.sku || 'Sin código'}`}
          onClose={closeModal}
        >
          <StockManagementForm
            product={selectedProduct}
            onCancel={closeModal}
            onSuccess={closeModal}
          />
        </Modal>
      ) : null}
    </>
  );
}
