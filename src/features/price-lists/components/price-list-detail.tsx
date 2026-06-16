import { getProblemMessage } from 'app/api';
import type { ProblemDetails } from 'app/api';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { EmptyState } from 'shared/components/empty-state';
import { LoadingState } from 'shared/components/loading-state';
import { StatusBadge } from 'shared/components/status-badge';
import type { PriceListDto, ProductDto, ProductPriceDto } from 'shared/models/api-models';
import { formatDate, formatMoney } from 'shared/utils/formatters';

interface PriceListDetailProps {
  priceList: PriceListDto;
  products: ProductDto[];
  productsError: ProblemDetails | null;
  isProductsLoading: boolean;
  onAddProduct: () => void;
  onEditProduct: (productPrice: ProductPriceDto) => void;
  onRemoveProduct: (productPrice: ProductPriceDto) => void;
}

const formatValidity = (priceList: PriceListDto) => {
  if (!priceList.validFromUtc) {
    return 'Sin vigencia definida';
  }

  return priceList.validUntilUtc
    ? `${formatDate(priceList.validFromUtc)} al ${formatDate(priceList.validUntilUtc)}`
    : `Desde ${formatDate(priceList.validFromUtc)}`;
};

export function PriceListDetail({
  priceList,
  products,
  productsError,
  isProductsLoading,
  onAddProduct,
  onEditProduct,
  onRemoveProduct,
}: PriceListDetailProps) {
  const isDraft = priceList.status === 'Draft';
  const productById = new Map(products.map((product) => [product.id, product]));
  const hasAvailableProducts = products.some(
    (product) => !priceList.productPrices.some((item) => item.productId === product.id),
  );

  const columns: DataTableColumn<ProductPriceDto>[] = [
    {
      header: 'Producto',
      render: (productPrice) => {
        const product = productById.get(productPrice.productId);

        return (
          <span className="stacked-cell">
            <strong>{product?.name ?? 'Producto no disponible'}</strong>
            <small>{product?.sku || 'Sin código'}</small>
          </span>
        );
      },
    },
    {
      header: 'Precio base',
      render: (productPrice) => {
        const product = productById.get(productPrice.productId);
        return product ? formatMoney(product.basePrice) : 'No disponible';
      },
    },
    { header: 'Precio especial', render: (productPrice) => formatMoney(productPrice.price) },
    ...(isDraft
      ? [
          {
            header: 'Acciones',
            render: (productPrice: ProductPriceDto) => (
              <div className="row-actions">
                <button
                  className="button button-secondary button-small"
                  type="button"
                  onClick={() => onEditProduct(productPrice)}
                >
                  Editar precio
                </button>
                <button
                  className="button button-danger button-small"
                  type="button"
                  onClick={() => onRemoveProduct(productPrice)}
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
      <div className="order-summary">
        <div>
          <span>Versión</span>
          <strong>v{priceList.version}</strong>
        </div>
        <div>
          <span>Estado</span>
          <StatusBadge status={priceList.status} />
        </div>
        <div>
          <span>Vigencia</span>
          <strong>{formatValidity(priceList)}</strong>
        </div>
        <div>
          <span>Productos</span>
          <strong>{priceList.productPrices.length}</strong>
        </div>
        <div>
          <span>Fila</span>
          <strong>{priceList.rowVersion}</strong>
        </div>
        <div>
          <span>Actualización</span>
          <strong>{priceList.activatedAtUtc ? formatDate(priceList.activatedAtUtc) : 'Pendiente'}</strong>
        </div>
      </div>
      <div className="detail-toolbar">
        <p>
          {isDraft
            ? 'Sólo las versiones en borrador permiten editar productos y precios.'
            : 'Esta versión está cerrada para edición; creá una nueva versión para cambiar precios.'}
        </p>
        <div className="row-actions">
          {isDraft ? (
            <button
              className="button button-primary"
              disabled={isProductsLoading || Boolean(productsError) || !hasAvailableProducts}
              type="button"
              onClick={onAddProduct}
            >
              Agregar producto
            </button>
          ) : null}
        </div>
      </div>
      {isProductsLoading ? <LoadingState label="Cargando catálogo..." /> : null}
      {productsError ? <div className="form-error">{getProblemMessage(productsError)}</div> : null}
      {!isProductsLoading && !priceList.productPrices.length ? (
        <EmptyState
          title="La lista todavía no tiene precios especiales"
          description={
            isDraft
              ? 'Agregá un producto para definir su precio dentro de esta versión.'
              : 'Esta versión no tiene productos con precio especial.'
          }
        />
      ) : null}
      {priceList.productPrices.length ? (
        <DataTable columns={columns} data={priceList.productPrices} getRowKey={(item) => item.productId} />
      ) : null}
    </>
  );
}
