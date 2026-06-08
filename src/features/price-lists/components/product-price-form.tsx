import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import { getProblemMessage } from 'app/api';
import type { PriceListDto, ProductDto, ProductPriceDto } from 'shared/models/api-models';
import { formatMoney } from 'shared/utils/formatters';

import { useSetProductPrice } from '../hooks';
import { productPriceSchema } from '../schema/product-price.schema';
import type { ProductPriceFormValues } from '../schema/product-price.schema';

interface ProductPriceFormProps {
  priceList: PriceListDto;
  products: ProductDto[];
  productPrice?: ProductPriceDto;
  onCancel: () => void;
  onSuccess: () => void;
}

export function ProductPriceForm({
  priceList,
  products,
  productPrice,
  onCancel,
  onSuccess,
}: ProductPriceFormProps) {
  const setProductPrice = useSetProductPrice();
  const availableProducts = products.filter(
    (product) =>
      product.id === productPrice?.productId ||
      !priceList.productPrices.some((item) => item.productId === product.id),
  );
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductPriceFormValues>({
    resolver: zodResolver(productPriceSchema),
    defaultValues: {
      productId: productPrice?.productId ?? '',
      price: productPrice?.price ?? 0,
    },
  });
  const selectedProductId = useWatch({ control, name: 'productId' });
  const selectedProduct = products.find((product) => product.id === selectedProductId);

  const onSubmit = handleSubmit((values) => {
    setProductPrice.mutate(
      {
        id: priceList.id,
        productId: values.productId,
        request: { price: values.price },
      },
      { onSuccess },
    );
  });

  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <label className="field">
        <span>Producto</span>
        {productPrice ? (
          <>
            <input
              readOnly
              value={
                selectedProduct
                  ? `${selectedProduct.name}${selectedProduct.sku ? ` · ${selectedProduct.sku}` : ''}`
                  : 'Producto no disponible'
              }
            />
            <input type="hidden" {...register('productId')} />
          </>
        ) : (
          <select {...register('productId')}>
            <option value="">Seleccionar producto</option>
            {availableProducts.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
                {product.sku ? ` · ${product.sku}` : ''}
                {product.status === 'Discontinued' ? ' · Discontinuado' : ''}
              </option>
            ))}
          </select>
        )}
        {errors.productId ? <small>{errors.productId.message}</small> : null}
      </label>
      {selectedProduct ? (
        <p className="modal-note">
          Precio base de referencia: <strong>{formatMoney(selectedProduct.basePrice)}</strong>
        </p>
      ) : null}
      <label className="field">
        <span>Precio especial</span>
        <input
          min="0"
          step="0.01"
          type="number"
          {...register('price', { valueAsNumber: true })}
        />
        {errors.price ? <small>{errors.price.message}</small> : null}
      </label>
      {setProductPrice.error ? (
        <div className="form-error">{getProblemMessage(setProductPrice.error)}</div>
      ) : null}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button className="button button-primary" disabled={setProductPrice.isPending} type="submit">
          {setProductPrice.isPending ? 'Guardando...' : 'Guardar precio'}
        </button>
      </div>
    </form>
  );
}
