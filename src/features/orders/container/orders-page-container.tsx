import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { getProblemMessage } from 'app/api';
import { useCustomers } from 'features/customers/hooks';
import { useProductCatalog, useProducts } from 'features/products/hooks';
import { useUserCatalog } from 'features/users/hooks';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { Pagination } from 'shared/components/pagination';
import { Modal } from 'shared/components/modal';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type {
  OrderDetailDto,
  OrderDto,
  OrderLineDto,
  OrderListItemDto,
} from 'shared/models/api-models';
import { formatDate, formatMoney } from 'shared/utils/formatters';
import { useAuthStore } from 'store/auth-store';

import {
  OrderActionModal,
  OrderDetail,
  OrderFilters,
  OrderLineForm,
  StartOrderForm,
} from '../components';
import type { OrderActionTarget } from '../components';
import {
  useCancelOrder,
  useConfirmOrder,
  useOrder,
  useOrders,
  useRemoveOrderLine,
} from '../hooks';
import type { OrderListFilters } from '../services';

const asActionTarget = (order: OrderListItemDto | OrderDetailDto): OrderActionTarget => ({
  id: order.id,
  orderNumber: order.orderNumber,
  customerName: order.customerName,
  status: order.status,
  total: order.total,
  lineCount: 'lineCount' in order ? order.lineCount : order.lines.length,
  rowVersion: order.rowVersion,
});

export function OrdersPageContainer() {
  const currentUserRole = useAuthStore((state) => state.user?.role);
  const isAdministrator = currentUserRole === 'Administrator';
  const canManageOrders = isAdministrator || currentUserRole === 'SalesRep';
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchParams, setSearchParams] = useSearchParams();
  const statusParam = searchParams.get('status');
  const filters: OrderListFilters = {
    status: statusParam === 'Draft' || statusParam === 'Confirmed' || statusParam === 'Cancelled' ? statusParam : '',
    customerId: searchParams.get('customerId') ?? '',
    salesRepId: isAdministrator ? searchParams.get('salesRepId') ?? '' : '',
    dateFrom: searchParams.get('dateFrom') ?? '',
    dateTo: searchParams.get('dateTo') ?? '',
    dateField: searchParams.get('dateField') === 'Confirmed' ? 'Confirmed' : 'Created',
  };
  const setFilters = (next: OrderListFilters) => setSearchParams((previous) => {
    const updated = new URLSearchParams(previous);
    for (const key of ['status', 'customerId', 'salesRepId', 'dateFrom', 'dateTo', 'dateField'] as const) {
      const value = next[key];
      if (value) updated.set(key, value);
      else updated.delete(key);
    }
    return updated;
  });
  const isStartOpen = searchParams.get('new') === '1';
  const selectedOrderId = searchParams.get('orderId');
  const detailRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (selectedOrderId) detailRef.current?.scrollIntoView({ block: 'start' });
  }, [selectedOrderId]);
  const setIsStartOpen = (open: boolean) => setSearchParams((previous) => {
    const updated = new URLSearchParams(previous);
    if (open) updated.set('new', '1');
    else updated.delete('new');
    return updated;
  });
  const setSelectedOrderId = (id: string | null) => setSearchParams((previous) => {
    const updated = new URLSearchParams(previous);
    if (id) updated.set('orderId', id);
    else updated.delete('orderId');
    updated.delete('new');
    return updated;
  });
  const [isLineFormOpen, setIsLineFormOpen] = useState(false);
  const [editingLine, setEditingLine] = useState<OrderLineDto | null>(null);
  const [removeLineVersion, setRemoveLineVersion] = useState<number | null>(null);
  const [removeLineTarget, setRemoveLineTarget] = useState<OrderLineDto | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<OrderActionTarget | null>(null);
  const [cancelTarget, setCancelTarget] = useState<OrderActionTarget | null>(null);

  const orders = useOrders({ ...filters, page, pageSize });
  const customers = useCustomers();
  const users = useUserCatalog(isAdministrator);
  const [productSearch, setProductSearch] = useState('');
  const [productPage, setProductPage] = useState(1);
  const [productPageSize, setProductPageSize] = useState(20);
  const products = useProducts({ status: 'Active', searchText: productSearch, page: productPage, pageSize: productPageSize });
  const catalog = useProductCatalog(Boolean(selectedOrderId));
  const selectedOrder = useOrder(selectedOrderId);
  const removeOrderLine = useRemoveOrderLine();
  const confirmOrder = useConfirmOrder();
  const cancelOrder = useCancelOrder();

  const closeDetail = () => {
    setSelectedOrderId(null);
    setIsLineFormOpen(false);
    setEditingLine(null);
    setRemoveLineTarget(null);
  };

  const handleStartSuccess = (order: OrderDto) => {
    setSelectedOrderId(order.id);
  };

  const openAddLine = () => {
    setProductSearch('');
    setProductPage(1);
    setEditingLine(null);
    setIsLineFormOpen(true);
  };

  const openEditLine = (line: OrderLineDto) => {
    setEditingLine(line);
    setIsLineFormOpen(true);
  };

  const closeLineForm = () => {
    setEditingLine(null);
    setIsLineFormOpen(false);
  };

  const openRemoveLine = (line: OrderLineDto) => {
    removeOrderLine.reset();
    setRemoveLineVersion(selectedOrder.data?.rowVersion ?? null);
    setRemoveLineTarget(line);
  };

  const closeRemoveLine = () => {
    removeOrderLine.reset();
    setRemoveLineTarget(null);
  };

  const confirmRemoveLine = () => {
    if (!selectedOrderId || !removeLineTarget || !selectedOrder.data
      || removeLineVersion !== selectedOrder.data.rowVersion) return;

    removeOrderLine.mutate(
      {
        id: selectedOrderId,
        productId: removeLineTarget.productId,
        rowVersion: selectedOrder.data.rowVersion,
      },
      { onSuccess: closeRemoveLine },
    );
  };

  const openConfirm = (order: OrderListItemDto | OrderDetailDto) => {
    confirmOrder.reset();
    setConfirmTarget(asActionTarget(order));
  };

  const closeConfirm = () => {
    confirmOrder.reset();
    setConfirmTarget(null);
  };

  const confirmSelectedOrder = () => {
    if (!confirmTarget) return;

    confirmOrder.mutate(
      { id: confirmTarget.id, request: { rowVersion: confirmTarget.rowVersion } },
      { onSuccess: closeConfirm },
    );
  };

  const openCancel = (order: OrderListItemDto | OrderDetailDto) => {
    cancelOrder.reset();
    setCancelTarget(asActionTarget(order));
  };

  const closeCancel = () => {
    cancelOrder.reset();
    setCancelTarget(null);
  };

  const cancelSelectedOrder = (reason?: string) => {
    if (!cancelTarget) return;

    cancelOrder.mutate(
      {
        id: cancelTarget.id,
        request: {
          cancellationReason: reason ?? '',
          rowVersion: cancelTarget.rowVersion,
        },
      },
      { onSuccess: closeCancel },
    );
  };

  const columns: DataTableColumn<OrderListItemDto>[] = [
    { header: 'Pedido', render: (order) => <strong>{order.orderNumber}</strong> },
    { header: 'Cliente', render: (order) => order.customerName },
    { header: 'Total', render: (order) => formatMoney(order.total) },
    { header: 'Fecha', render: (order) => formatDate(order.createdAtUtc) },
    { header: 'Responsable', render: (order) => order.salesRepName },
    { header: 'Líneas', render: (order) => order.lineCount },
    { header: 'Estado', render: (order) => <StatusBadge status={order.status} /> },
    {
      header: 'Acciones',
      render: (order) => (
        <div className="row-actions">
          <button
            className="button button-secondary button-small"
            type="button"
            onClick={() => setSelectedOrderId(order.id)}
          >
            {order.status === 'Draft' && canManageOrders ? 'Editar borrador' : 'Ver detalle'}
          </button>
          {canManageOrders && order.status === 'Draft' ? (
            <button
              className="button button-success button-small"
              disabled={!order.lineCount}
              type="button"
              onClick={() => openConfirm(order)}
            >
              Confirmar
            </button>
          ) : null}
          {canManageOrders && order.status !== 'Cancelled' ? (
            <button
              className="button button-danger button-small"
              type="button"
              onClick={() => openCancel(order)}
            >
              Cancelar
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageCard
        title="Pedidos registrados"
        description={
          isAdministrator
            ? 'Pedidos de la distribuidora y sus responsables.'
            : 'Tus borradores, pedidos confirmados y cancelados.'
        }
        actions={
          canManageOrders ? (
            <button className="button button-primary" type="button" onClick={() => setIsStartOpen(true)}>
              Nuevo pedido
            </button>
          ) : null
        }
      >
        <OrderFilters
          customers={customers.data ?? []}
          filters={filters}
          isAdministrator={isAdministrator}
          isCustomersDisabled={customers.isLoading || Boolean(customers.error)}
          isUsersDisabled={users.isLoading || Boolean(users.error)}
          users={users.data ?? []}
          onChange={(next) => { setFilters(next); setPage(1); }}
          onClear={() => { setFilters({}); setPage(1); }}
        />
        <QueryState
          error={orders.error}
          isEmpty={!orders.data?.items.length}
          isLoading={orders.isLoading}
          emptyTitle="No hay pedidos para mostrar"
          emptyDescription="Creá un pedido o modificá los filtros aplicados."
        >
          <DataTable columns={columns} data={orders.data?.items ?? []} getRowKey={(item) => item.id} />
        </QueryState>
        <Pagination page={page} pageSize={pageSize} totalCount={orders.data?.totalCount}
          totalPages={orders.data?.totalPages} isLoading={orders.isFetching}
          onPageChange={setPage} onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} />
      </PageCard>
      {selectedOrderId ? (
        <section ref={detailRef} aria-label="Detalle del pedido">
        <PageCard
          title={
            selectedOrder.data
              ? `${selectedOrder.data.status === 'Draft' && canManageOrders ? 'Editar borrador' : 'Detalle'} · ${
                  selectedOrder.data.orderNumber
                }`
              : 'Detalle de pedido'
          }
          description="Cliente, responsable, líneas y precios guardados."
          actions={
            <button className="button button-secondary" type="button" onClick={closeDetail}>
              Cerrar detalle
            </button>
          }
        >
          <QueryState
            error={selectedOrder.error}
            isEmpty={false}
            isLoading={selectedOrder.isLoading}
            emptyTitle=""
            emptyDescription=""
          >
            {selectedOrder.data ? (
              <OrderDetail
                key={selectedOrder.data.id}
                order={selectedOrder.data}
                products={catalog.data ?? []}
                productsError={catalog.error}
                isProductsLoading={catalog.isLoading}
                canManage={canManageOrders}
                onAddLine={openAddLine}
                onCancelOrder={() => openCancel(selectedOrder.data!)}
                onConfirmOrder={() => openConfirm(selectedOrder.data!)}
                onEditLine={openEditLine}
                onRemoveLine={openRemoveLine}
              />
            ) : null}
          </QueryState>
        </PageCard>
        </section>
      ) : null}
      {isStartOpen ? (
        <Modal
          title="Nuevo pedido"
          description="Seleccioná un cliente para iniciar un borrador."
          onClose={() => setIsStartOpen(false)}
        >
          <StartOrderForm
            customers={customers.data ?? []}
            customersError={customers.error}
            isCustomersLoading={customers.isLoading}
            onCancel={() => setIsStartOpen(false)}
            onSuccess={handleStartSuccess}
          />
        </Modal>
      ) : null}
      {isLineFormOpen && selectedOrder.data ? (
        <Modal
          title={editingLine ? 'Cambiar cantidad' : 'Agregar línea'}
          description={`${selectedOrder.data.customerName} · Pedido ${selectedOrder.data.orderNumber}`}
          onClose={closeLineForm}
        >
          <OrderLineForm
            order={selectedOrder.data}
            products={products.data?.items ?? []}
            productsError={products.error}
            isProductsLoading={products.isFetching}
            productSearch={productSearch}
            productPage={productPage}
            productPageSize={productPageSize}
            productTotalCount={products.data?.totalCount}
            productTotalPages={products.data?.totalPages}
            onProductSearch={(search) => { setProductSearch(search); setProductPage(1); }}
            onProductPageChange={setProductPage}
            onProductPageSizeChange={(size) => { setProductPageSize(size); setProductPage(1); }}
            line={editingLine ?? undefined}
            onCancel={closeLineForm}
            onSuccess={closeLineForm}
          />
        </Modal>
      ) : null}
      {removeLineTarget ? (
        <Modal title="Quitar línea" description={removeLineTarget.productDescription} onClose={closeRemoveLine}>
          <div className="form-stack">
            <p className="modal-note">
              El producto se quitará del borrador. Esta acción no modifica stock.
            </p>
            {removeLineVersion !== selectedOrder.data?.rowVersion ? (
              <p className="form-error" role="alert">El pedido cambió. Volvé y revisá la versión actual antes de quitar la línea.</p>
            ) : null}
            {removeOrderLine.error ? (
              <div className="form-error">{getProblemMessage(removeOrderLine.error)}</div>
            ) : null}
            <div className="form-actions">
              <button className="button button-secondary" type="button" onClick={closeRemoveLine}>
                Volver
              </button>
              <button
                className="button button-danger"
                disabled={removeOrderLine.isPending || removeLineVersion !== selectedOrder.data?.rowVersion}
                type="button"
                onClick={confirmRemoveLine}
              >
                {removeOrderLine.isPending ? 'Quitando...' : 'Quitar línea'}
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
      {confirmTarget ? (
        <OrderActionModal
          action="confirm"
          error={confirmOrder.error}
          isPending={confirmOrder.isPending}
          target={confirmTarget}
          onClose={closeConfirm}
          onConfirm={confirmSelectedOrder}
        />
      ) : null}
      {cancelTarget ? (
        <OrderActionModal
          action="cancel"
          error={cancelOrder.error}
          isPending={cancelOrder.isPending}
          target={cancelTarget}
          onClose={closeCancel}
          onConfirm={cancelSelectedOrder}
        />
      ) : null}
    </>
  );
}
