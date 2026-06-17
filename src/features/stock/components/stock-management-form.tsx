import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import { getProblemMessage } from 'app/api';
import type { ProductWithStockDto } from 'shared/models/api-models';

import { useManageStock } from '../hooks/use-stock';
import { stockManagementSchema } from '../schema/stock-management.schema';
import type { StockManagementFormValues } from '../schema/stock-management.schema';

interface StockManagementFormProps {
  product: ProductWithStockDto;
  onCancel: () => void;
  onSuccess: () => void;
}

export function StockManagementForm({
  product,
  onCancel,
  onSuccess,
}: StockManagementFormProps) {
  const manageStock = useManageStock();
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StockManagementFormValues>({
    resolver: zodResolver(stockManagementSchema),
    defaultValues: {
      operation: 'increase',
      amount: 0,
      isInitialLoad: product.available === 0,
      reason: '',
    },
  });
  const operation = useWatch({ control, name: 'operation' });
  const isIncrease = operation === 'increase';

  const onSubmit = handleSubmit((values) => {
    const reason = values.reason.trim();

    if (values.operation === 'increase') {
      manageStock.mutate(
        {
          productId: product.id,
          operation: 'increase',
          request: {
            amount: values.amount,
            isInitialLoad: values.isInitialLoad,
            reason: reason || null,
          },
        },
        { onSuccess },
      );
      return;
    }

    manageStock.mutate(
      {
        productId: product.id,
        operation: 'adjust',
        request: {
          amount: values.amount,
          rowVersion: product.stockRowVersion,
          reason,
        },
      },
      { onSuccess },
    );
  });

  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <p className="modal-note">
        Stock actual: <strong>{product.available} {product.saleUnit}</strong>. Los ajustes usan
        la versión de stock actual para evitar sobrescribir cambios concurrentes.
      </p>
      <label className="field">
        <span>Operación</span>
        <select {...register('operation')}>
          <option value="increase">Ingreso de mercadería</option>
          <option value="adjust">Ajuste de cantidad real</option>
        </select>
      </label>
      {isIncrease ? (
        <label className="field checkbox-field">
          <input type="checkbox" {...register('isInitialLoad')} />
          <span>Registrar como carga inicial</span>
        </label>
      ) : null}
      <label className="field">
        <span>{isIncrease ? 'Cantidad a ingresar' : 'Nueva cantidad disponible'}</span>
        <input
          min="0"
          step="0.01"
          type="number"
          {...register('amount', { valueAsNumber: true })}
        />
        {errors.amount ? <small>{errors.amount.message}</small> : null}
      </label>
      <label className="field">
        <span>{isIncrease ? 'Motivo' : 'Motivo del ajuste'}</span>
        <input
          placeholder={isIncrease ? 'Compra, reposición, carga inicial...' : 'Conteo físico, merma...'}
          {...register('reason')}
        />
        <span className="field-hint">
          {isIncrease ? 'Opcional para ingresos. Obligatorio para ajustes.' : 'Obligatorio.'}
        </span>
        {errors.reason ? <small>{errors.reason.message}</small> : null}
      </label>
      {manageStock.error ? (
        <div className="form-error">{getProblemMessage(manageStock.error)}</div>
      ) : null}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button className="button button-primary" disabled={manageStock.isPending} type="submit">
          {manageStock.isPending ? 'Guardando...' : 'Guardar stock'}
        </button>
      </div>
    </form>
  );
}
