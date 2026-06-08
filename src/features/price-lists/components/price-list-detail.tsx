import { getProblemMessage } from 'app/api';
import type { ProblemDetails } from 'app/api';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { EmptyState } from 'shared/components/empty-state';
import { LoadingState } from 'shared/components/loading-state';
import type { PriceListDto, ProductDto, ProductPriceDto } from 'shared/models/api-models';
import { formatMoney } from 'shared/utils/formatters';

interface PriceListDetailProps {
  priceList: PriceListDto;
  products: ProductDto[];
  productsError: ProblemDetails | null;
  isProductsLoading: boolean;
  onAddProduct: () => void;
  onEditProduct: (productPrice: ProductPriceDto) => void;
  onRemoveProduct: (productPrice: ProductPriceDto) => void;
}

export function PriceListDetail({
  priceList,
  products,
  productsError,
  isProductsLoading,
  onAddProduct,
  onEditProduct,
  onRemoveProduct,
}: PriceListDetailProps) {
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
    {
      header: 'Acciones',
      render: (productPrice) => (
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
  ];

  return (
    <>
      <div className="detail-toolbar">
        <p>
          Los productos sin precio especial continúan usando su precio base.
        </p>
        <div className="row-actions">
          <button
            className="button button-primary"
            disabled={isProductsLoading || Boolean(productsError) || !hasAvailableProducts}
            type="button"
            onClick={onAddProduct}
          >
            Agregar producto
          </button>
        </div>
      </div>
      {isProductsLoading ? <LoadingState label="Cargando catálogo..." /> : null}
      {productsError ? (
        <div className="form-error">{getProblemMessage(productsError)}</div>
      ) : null}
      {!isProductsLoading && !priceList.productPrices.length ? (
        <EmptyState
          title="La lista todavía no tiene precios especiales"
          description="Agregá un producto para definir su precio dentro de esta lista."
        />
      ) : null}
      {priceList.productPrices.length ? (
        <DataTable columns={columns} data={priceList.productPrices} getRowKey={(item) => item.productId} />
      ) : null}
    </>
  );
}
