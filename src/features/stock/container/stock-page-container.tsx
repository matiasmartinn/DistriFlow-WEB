import { useState } from 'react';

import { Pagination } from 'shared/components/pagination';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { Modal } from 'shared/components/modal';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { ProductWithStockDto, StockMovementDto } from 'shared/models/api-models';
import { formatDate } from 'shared/utils/formatters';
import { useAuthStore } from 'store/auth-store';

import { StockManagementForm } from '../components';
import { useStock, useStockMovements } from '../hooks/use-stock';
import type { StockMovementFilters } from '../services/stock.service';

const movementTypeLabel: Record<string, string> = {
  Entry: 'Ingreso',
  Exit: 'Salida por pedido',
  AdjustmentIncrease: 'Ajuste positivo',
  AdjustmentDecrease: 'Ajuste negativo',
  OrderCancellationReversal: 'Reversión por cancelación',
};

const referenceTypeLabel: Record<string, string> = {
  ManualEntry: 'Ingreso manual',
  InitialLoad: 'Carga inicial',
  ManualAdjustment: 'Ajuste manual',
  Order: 'Pedido',
  OrderCancellation: 'Cancelación de pedido',
};

export function StockPageContainer() {
  const isAdministrator = useAuthStore((state) => state.user?.role === 'Administrator');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const stock = useStock({ page, pageSize });
  const [selectedProduct, setSelectedProduct] = useState<ProductWithStockDto | null>(null);
  const [movementFilters, setMovementFilters] = useState<StockMovementFilters>({});
  const movements = useStockMovements(movementFilters, isAdministrator);

  const productNameById = new Map((stock.data?.items ?? []).map((product) => [product.id, product.name]));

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

  const movementColumns: DataTableColumn<StockMovementDto>[] = [
    { header: 'Fecha', render: (movement) => formatDate(movement.createdAtUtc) },
    {
      header: 'Producto',
      render: (movement) => productNameById.get(movement.productId) ?? movement.productId.slice(0, 8),
    },
    { header: 'Tipo', render: (movement) => movementTypeLabel[movement.type] ?? movement.type },
    {
      header: 'Cantidad',
      render: (movement) => `${movement.quantity} ${movement.saleUnit}`,
    },
    {
      header: 'Resultado',
      render: (movement) => `${movement.previousQuantity} → ${movement.resultingQuantity}`,
    },
    {
      header: 'Referencia',
      render: (movement) => referenceTypeLabel[movement.referenceType] ?? movement.referenceType,
    },
    { header: 'Motivo', render: (movement) => movement.reason || 'Sin motivo' },
  ];

  const updateMovementFilter = <K extends keyof StockMovementFilters>(
    key: K,
    value: StockMovementFilters[K],
  ) => setMovementFilters((current) => ({ ...current, [key]: value }));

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
      {isAdministrator ? (
        <PageCard
          title="Movimientos de stock"
          description="Entradas, ajustes y movimientos generados por pedidos."
        >
          <div className="filters-toolbar">
            <select
              className="compact-select"
              value={movementFilters.productId ?? ''}
              onChange={(event) => updateMovementFilter('productId', event.target.value)}
            >
              <option value="">Todos los productos</option>
              {(stock.data?.items ?? []).map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
            <select
              className="compact-select"
              value={movementFilters.referenceType ?? ''}
              onChange={(event) => updateMovementFilter('referenceType', event.target.value)}
            >
              <option value="">Todas las referencias</option>
              {Object.entries(referenceTypeLabel).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <label className="compact-date-field">
              <span>Desde</span>
              <input
                className="compact-input"
                type="date"
                value={movementFilters.dateFrom ?? ''}
                onChange={(event) => updateMovementFilter('dateFrom', event.target.value)}
              />
            </label>
            <label className="compact-date-field">
              <span>Hasta</span>
              <input
                className="compact-input"
                type="date"
                value={movementFilters.dateTo ?? ''}
                onChange={(event) => updateMovementFilter('dateTo', event.target.value)}
              />
            </label>
            <button className="button button-secondary" type="button" onClick={() => setMovementFilters({})}>
              Limpiar filtros
            </button>
          </div>
          <QueryState
            error={movements.error}
            isEmpty={!movements.data?.items.length}
            isLoading={movements.isLoading}
            emptyTitle="No hay movimientos para mostrar"
            emptyDescription="Los movimientos aparecerán cuando se registre stock o se confirmen pedidos."
          >
            <DataTable
              columns={movementColumns}
              data={movements.data?.items ?? []}
              getRowKey={(item) => item.id}
            />
          </QueryState>
        </PageCard>
      ) : null}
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
