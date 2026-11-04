import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { getProblemMessage } from 'app/api';
import type { ProblemDetails } from 'app/api';
import { useProductStock } from 'features/stock/hooks/use-stock';
import { Pagination } from 'shared/components/pagination';
import type { OrderDetailDto, OrderLineDto, ProductWithStockDto } from 'shared/models/api-models';
import { formatMoney } from 'shared/utils/formatters';

import { useAddOrderLine, useChangeOrderLineQuantity } from '../hooks';
import { orderLineSchema } from '../schema/order-line.schema';
import type { OrderLineFormValues } from '../schema/order-line.schema';

interface OrderLineFormProps {
  order: OrderDetailDto;
  products: ProductWithStockDto[];
  productsError: ProblemDetails | null;
  isProductsLoading: boolean;
  productSearch: string;
  productPage: number;
  productPageSize: number;
  productTotalCount?: number;
  productTotalPages?: number;
  onProductSearch: (search: string) => void;
  onProductPageChange: (page: number) => void;
  onProductPageSizeChange: (size: number) => void;
  line?: OrderLineDto;
  onCancel: () => void;
  onSuccess: () => void;
}

export function OrderLineForm({
  order,
  products,
  productsError,
  isProductsLoading,
  productSearch,
  productPage,
  productPageSize,
  productTotalCount,
  productTotalPages,
  onProductSearch,
  onProductPageChange,
  onProductPageSizeChange,
  line,
  onCancel,
  onSuccess,
}: OrderLineFormProps) {
  const addOrderLine = useAddOrderLine();
  const changeOrderLineQuantity = useChangeOrderLineQuantity();
  const mutation = line ? changeOrderLineQuantity : addOrderLine;
  const [openedVersion] = useState(order.rowVersion);
  const isStale = openedVersion !== order.rowVersion || order.status !== 'Draft';
  const [selection, setSelection] = useState<ProductWithStockDto | null>(null);
  const availableProducts = products.filter(
    (product) =>
      product.id === line?.productId ||
      !order.lines.some((orderLine) => orderLine.productId === product.id),
  );
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OrderLineFormValues>({
    resolver: zodResolver(orderLineSchema),
    defaultValues: {
      productId: line?.productId ?? '',
      amount: line?.amount ?? 1,
    },
  });
  const selectedProductId = useWatch({ control, name: 'productId' });
  const selectedProduct = products.find((product) => product.id === selectedProductId)
    ?? (selection?.id === selectedProductId ? selection : undefined);
  const selectedStock = useProductStock(selectedProductId || undefined);
  const productField = register('productId');

  const onSubmit = handleSubmit((values) => {
    if (isStale) return;
    if (line) {
      changeOrderLineQuantity.mutate(
        {
          id: order.id,
          productId: line.productId,
          request: { amount: values.amount, rowVersion: openedVersion },
        },
        { onSuccess },
      );
      return;
    }

    addOrderLine.mutate(
      {
        id: order.id,
        request: {
          productId: values.productId,
          amount: values.amount,
          rowVersion: order.rowVersion,
        },
      },
      { onSuccess },
    );
  });

  return (
    <form className="form-stack" onSubmit={onSubmit}>
      {isStale ? (
        <p className="form-error" role="alert">El pedido cambió mientras lo editabas. Tus datos siguen visibles. Cerrá este formulario y revisá el pedido actualizado antes de volver a editar.</p>
      ) : null}
      {!line ? (
        <label className="field">
          <span>Buscar producto por nombre o SKU</span>
          <input type="search" value={productSearch}
            onChange={(event) => onProductSearch(event.target.value)} />
        </label>
      ) : null}
      <label className="field">
        <span>Producto</span>
        {line ? (
          <>
            <input readOnly value={line.productDescription} />
            <input type="hidden" {...register('productId')} />
          </>
        ) : (
          <select
            autoFocus
            disabled={isProductsLoading || Boolean(productsError)}
            {...productField}
            onChange={(event) => {
              void productField.onChange(event);
              setSelection(products.find((product) => product.id === event.target.value) ?? null);
            }}
          >
            <option value="">Seleccionar producto activo</option>
            {selectedProduct && !availableProducts.some((product) => product.id === selectedProduct.id) ? (
              <option value={selectedProduct.id}>{selectedProduct.name}</option>
            ) : null}
            {availableProducts.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
                {product.sku ? ` · ${product.sku}` : ''}
              </option>
            ))}
          </select>
        )}
        {errors.productId ? <small>{errors.productId.message}</small> : null}
      </label>
      {!line ? (
        <>
          {!isProductsLoading && !productsError && !availableProducts.length ? (
            <p role="status">No hay productos para agregar en esta página. Probá otra búsqueda o página.</p>
          ) : null}
          <Pagination page={productPage} pageSize={productPageSize}
            totalCount={productTotalCount} totalPages={productTotalPages} isLoading={isProductsLoading}
            onPageChange={onProductPageChange} onPageSizeChange={onProductPageSizeChange} />
        </>
      ) : null}
      {selectedProduct ? (
        <div className="summary-box">
          <span>Stock disponible</span>
          <strong>
            {selectedStock.error ? 'No disponible' : selectedStock.data?.available ?? 'Consultando...'} {selectedProduct.saleUnit}
          </strong>
          <span>Precio base de referencia</span>
          <strong>{formatMoney(selectedProduct.basePrice)}</strong>
        </div>
      ) : null}
      {line ? (
        <p className="modal-note">
          Precio aplicado al agregar la línea:{' '}
          <strong>{formatMoney(line.appliedUnitPrice)}</strong>
        </p>
      ) : (
        <p className="modal-note">
          El precio efectivo del cliente se calcula al agregar el producto y queda guardado en el
          borrador.
        </p>
      )}
      <label className="field">
        <span>Cantidad {selectedProduct ? `(${selectedProduct.saleUnit})` : ''}</span>
        <input
          min="0.01"
          step="0.01"
          type="number"
          {...register('amount', { valueAsNumber: true })}
        />
        {errors.amount ? <small>{errors.amount.message}</small> : null}
      </label>
      {productsError ? <div className="form-error">{getProblemMessage(productsError)}</div> : null}
      {mutation.error ? <div className="form-error">{getProblemMessage(mutation.error)}</div> : null}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button
          className="button button-primary"
          disabled={
            isStale || mutation.isPending ||
            (!line && (isProductsLoading || Boolean(productsError) || !selectedProduct))
          }
          type="submit"
        >
          {mutation.isPending ? 'Guardando...' : line ? 'Guardar cantidad' : 'Agregar línea'}
        </button>
      </div>
    </form>
  );
}
