import { useState } from 'react';

import { getProblemMessage } from 'app/api';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { Pagination } from 'shared/components/pagination';
import { Modal } from 'shared/components/modal';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { ProductWithStockDto } from 'shared/models/api-models';
import { formatMoney } from 'shared/utils/formatters';
import { useAuthStore } from 'store/auth-store';

import { ProductForm } from '../components';
import { useChangeProductStatus, useProducts } from '../hooks';
import type { ProductListFilters } from '../services';

export function ProductsPageContainer() {
  const isAdministrator = useAuthStore((state) => state.user?.role === 'Administrator');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchText, setSearchText] = useState('');
  const [status, setStatus] = useState<ProductListFilters['status']>('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductWithStockDto | null>(null);
  const [statusProduct, setStatusProduct] = useState<ProductWithStockDto | null>(null);
  const products = useProducts({ searchText, status, page, pageSize });
  const changeStatus = useChangeProductStatus();

  const openCreate = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const openEdit = (product: ProductWithStockDto) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setEditingProduct(null);
    setIsFormOpen(false);
  };

  const openStatusChange = (product: ProductWithStockDto) => {
    changeStatus.reset();
    setStatusProduct(product);
  };

  const closeStatusChange = () => {
    changeStatus.reset();
    setStatusProduct(null);
  };

  const confirmStatusChange = () => {
    if (!statusProduct) {
      return;
    }

    changeStatus.mutate(
      {
        id: statusProduct.id,
        action: statusProduct.status === 'Active' ? 'discontinue' : 'reactivate',
      },
      { onSuccess: closeStatusChange },
    );
  };

  const columns: DataTableColumn<ProductWithStockDto>[] = [
    { header: 'SKU', render: (product) => product.sku || 'Sin código' },
    { header: 'Producto', render: (product) => <strong>{product.name}</strong> },
    { header: 'Unidad', render: (product) => product.saleUnit },
    { header: 'Precio base', render: (product) => formatMoney(product.basePrice) },
    { header: 'Stock disponible', render: (product) => `${product.available} ${product.saleUnit}` },
    { header: 'Estado', render: (product) => <StatusBadge status={product.status} /> },
    ...(isAdministrator
      ? [
          {
            header: 'Acciones',
            render: (product: ProductWithStockDto) => (
              <div className="row-actions">
                <button
                  className="button button-secondary button-small"
                  type="button"
                  onClick={() => openEdit(product)}
                >
                  Editar
                </button>
                <button
                  className={`button button-small ${
                    product.status === 'Active' ? 'button-danger' : 'button-success'
                  }`}
                  type="button"
                  onClick={() => openStatusChange(product)}
                >
                  {product.status === 'Active' ? 'Discontinuar' : 'Reactivar'}
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <PageCard
        title="Catálogo"
        description="El stock se muestra junto al producto usando el listado integrado del backend."
        actions={
          <div className="card-toolbar">
            <input
              className="search-input"
              placeholder="Buscar por nombre o SKU"
              value={searchText}
              onChange={(event) => { setSearchText(event.target.value); setPage(1); }}
            />
            {isAdministrator ? (
              <>
                <select
                  className="compact-select"
                  value={status}
                  onChange={(event) => { setStatus(event.target.value as ProductListFilters['status']); setPage(1); }}
                >
                  <option value="">Todos los estados</option>
                  <option value="Active">Activos</option>
                  <option value="Discontinued">Discontinuados</option>
                </select>
                <button className="button button-primary" type="button" onClick={openCreate}>
                  Crear producto
                </button>
              </>
            ) : null}
          </div>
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
        <Pagination page={page} pageSize={pageSize} totalCount={products.data?.totalCount}
          totalPages={products.data?.totalPages} isLoading={products.isFetching}
          onPageChange={setPage} onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} />
      </PageCard>
      {isFormOpen ? (
        <Modal
          title={editingProduct ? `Editar ${editingProduct.name}` : 'Nuevo producto'}
          description="Completá únicamente los datos soportados por el catálogo actual."
          onClose={closeForm}
        >
          <ProductForm product={editingProduct ?? undefined} onCancel={closeForm} onSuccess={closeForm} />
        </Modal>
      ) : null}
      {statusProduct ? (
        <Modal
          title={statusProduct.status === 'Active' ? 'Discontinuar producto' : 'Reactivar producto'}
          description={statusProduct.name}
          onClose={closeStatusChange}
        >
          <div className="form-stack">
            <p className="modal-note">
              {statusProduct.status === 'Active'
                ? 'El producto dejará de estar disponible para nuevos pedidos.'
                : 'El producto volverá a estar disponible para nuevos pedidos.'}
            </p>
            {changeStatus.error ? (
              <div className="form-error">{getProblemMessage(changeStatus.error)}</div>
            ) : null}
            <div className="form-actions">
              <button
                className="button button-secondary"
                type="button"
                onClick={closeStatusChange}
              >
                Cancelar
              </button>
              <button
                className={`button ${
                  statusProduct.status === 'Active' ? 'button-danger' : 'button-success'
                }`}
                disabled={changeStatus.isPending}
                type="button"
                onClick={confirmStatusChange}
              >
                {changeStatus.isPending
                  ? 'Guardando...'
                  : statusProduct.status === 'Active'
                    ? 'Discontinuar'
                    : 'Reactivar'}
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
