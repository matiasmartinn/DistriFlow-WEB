import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { getProblemMessage } from 'app/api';
import type { ProductWithStockDto } from 'shared/models/api-models';

import { useCreateProduct, useUpdateProduct } from '../hooks';
import { productSchema } from '../schema/product.schema';
import type { ProductFormValues } from '../schema/product.schema';

interface ProductFormProps {
  product?: ProductWithStockDto;
  onCancel: () => void;
  onSuccess: () => void;
}

export function ProductForm({ product, onCancel, onSuccess }: ProductFormProps) {
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const mutation = product ? updateProduct : createProduct;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? '',
      sku: product?.sku ?? '',
      saleUnit: product?.saleUnit ?? '',
      basePrice: product?.basePrice ?? 0,
    },
  });

  const onSubmit = handleSubmit((values) => {
    const request = {
      name: values.name,
      sku: values.sku.trim() || null,
      saleUnit: values.saleUnit,
      basePrice: values.basePrice,
    };

    if (product) {
      updateProduct.mutate({ id: product.id, request }, { onSuccess });
      return;
    }

    createProduct.mutate(request, { onSuccess });
  });

  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <label className="field">
        <span>Nombre</span>
        <input autoFocus {...register('name')} />
        {errors.name ? <small>{errors.name.message}</small> : null}
      </label>
      <div className="form-grid">
        <label className="field">
          <span>SKU / Código opcional</span>
          <input {...register('sku')} />
          {errors.sku ? <small>{errors.sku.message}</small> : null}
        </label>
        <label className="field">
          <span>Unidad de venta</span>
          <input placeholder="unidad, caja, kg..." {...register('saleUnit')} />
          {errors.saleUnit ? <small>{errors.saleUnit.message}</small> : null}
        </label>
      </div>
      <label className="field">
        <span>Precio base</span>
        <input min="0" step="0.01" type="number" {...register('basePrice', { valueAsNumber: true })} />
        {errors.basePrice ? <small>{errors.basePrice.message}</small> : null}
      </label>
      {mutation.error ? <div className="form-error">{getProblemMessage(mutation.error)}</div> : null}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button className="button button-primary" disabled={mutation.isPending} type="submit">
          {mutation.isPending
            ? 'Guardando...'
            : product
              ? 'Guardar cambios'
              : 'Crear producto'}
        </button>
      </div>
    </form>
  );
}
