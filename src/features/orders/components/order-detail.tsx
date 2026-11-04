import { useState } from 'react';
import { getProblemMessage } from 'app/api';
import type { ProblemDetails } from 'app/api';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { EmptyState } from 'shared/components/empty-state';
import { LoadingState } from 'shared/components/loading-state';
import { StatusBadge } from 'shared/components/status-badge';
import type { OrderDetailDto, OrderLineDto, ProductDto } from 'shared/models/api-models';
import { formatDate, formatMoney } from 'shared/utils/formatters';

interface OrderDetailProps {
  order: OrderDetailDto;
  products: ProductDto[];
  productsError: ProblemDetails | null;
  isProductsLoading: boolean;
  canManage: boolean;
  onAddLine: () => void;
  onCancelOrder: () => void;
  onConfirmOrder: () => void;
  onEditLine: (line: OrderLineDto) => void;
  onRemoveLine: (line: OrderLineDto) => void;
}

const priceOriginLabel = {
  PriceList: 'Lista de precios',
  LastValidPrice: 'Último precio válido',
};

export function OrderDetail({
  order,
  products,
  productsError,
  isProductsLoading,
  canManage,
  onAddLine,
  onCancelOrder,
  onConfirmOrder,
  onEditLine,
  onRemoveLine,
}: OrderDetailProps) {
  const [openedVersion] = useState(order.rowVersion);
  const isDraft = order.status === 'Draft';
  const canEditDraft = canManage && isDraft;
  const productById = new Map(products.map((product) => [product.id, product]));

  const columns: DataTableColumn<OrderLineDto>[] = [
    {
      header: 'Producto',
      render: (line) => {
        const product = productById.get(line.productId);

        return (
          <span className="stacked-cell">
            <strong>{line.productDescription}</strong>
            <small>{product ? product.sku || 'Sin código' : '—'}</small>
          </span>
        );
      },
    },
    { header: 'Cantidad', render: (line) => `${line.amount} ${line.saleUnit}` },
    {
      header: 'Precio snapshot',
      render: (line) => (
        <span className="stacked-cell">
          <strong>{formatMoney(line.appliedUnitPrice)}</strong>
          <small>
            {priceOriginLabel[line.priceOrigin]}
            {line.priceListVersion ? ` · v${line.priceListVersion}` : ''}
          </small>
        </span>
      ),
    },
    { header: 'Subtotal', render: (line) => <strong>{formatMoney(line.subtotal)}</strong> },
    ...(canEditDraft
      ? [
          {
            header: 'Acciones',
            render: (line: OrderLineDto) => (
              <div className="row-actions">
                <button
                  className="button button-secondary button-small"
                  type="button"
                  onClick={() => onEditLine(line)}
                >
                  Cambiar cantidad
                </button>
                <button
                  className="button button-danger button-small"
                  type="button"
                  onClick={() => onRemoveLine(line)}
                >
                  Quitar
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      {openedVersion !== order.rowVersion ? <p className="inline-feedback" role="status">El pedido se actualizó. Estás viendo la versión más reciente.</p> : null}
      <div className="order-summary">
        <div>
          <span>Pedido</span>
          <strong>{order.orderNumber}</strong>
        </div>
        <div>
          <span>Cliente</span>
          <strong>{order.customerName}</strong>
        </div>
        <div>
          <span>Responsable</span>
          <strong>{order.salesRepName}</strong>
        </div>
        <div>
          <span>Fecha</span>
          <strong>{formatDate(order.createdAtUtc)}</strong>
        </div>
        <div>
          <span>Estado</span>
          <StatusBadge status={order.status} />
        </div>
        <div className="order-summary-total">
          <span>Total</span>
          <strong>{formatMoney(order.total)}</strong>
        </div>
      </div>
      <div className="detail-toolbar">
        <p>
          {canEditDraft
            ? 'Los cambios del borrador se guardan al agregar, editar o quitar líneas.'
            : 'Las cantidades y precios corresponden al snapshot guardado en el pedido.'}
        </p>
        <div className="row-actions">
          {canEditDraft ? (
            <>
              <button
                className="button button-primary"
                type="button"
                onClick={onAddLine}
              >
                Agregar línea
              </button>
              <button
                className="button button-success"
                disabled={!order.lines.length}
                type="button"
                onClick={onConfirmOrder}
              >
                Confirmar pedido
              </button>
            </>
          ) : null}
          {canManage && order.status !== 'Cancelled' ? (
            <button className="button button-danger" type="button" onClick={onCancelOrder}>
              Cancelar pedido
            </button>
          ) : null}
        </div>
      </div>
      {canEditDraft && isProductsLoading ? <LoadingState label="Cargando productos..." /> : null}
      {canEditDraft && productsError ? (
        <div className="inline-feedback form-error">{getProblemMessage(productsError)}</div>
      ) : null}
      {!order.lines.length ? (
        <EmptyState
          title="El borrador todavía no tiene líneas"
          description="Agregá productos antes de confirmar el pedido."
        />
      ) : (
        <DataTable columns={columns} data={order.lines} getRowKey={(line) => line.productId} />
      )}
    </>
  );
}
