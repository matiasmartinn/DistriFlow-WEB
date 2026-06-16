import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { getProblemMessage } from 'app/api';
import type { PriceListDto } from 'shared/models/api-models';

import { useActivatePriceList } from '../hooks';
import { activatePriceListSchema } from '../schema/activate-price-list.schema';
import type { ActivatePriceListFormValues } from '../schema/activate-price-list.schema';

interface ActivatePriceListFormProps {
  priceList: PriceListDto;
  onCancel: () => void;
  onSuccess: () => void;
}

const toUtcStartOfDay = (value: string) => new Date(`${value}T00:00:00.000Z`).toISOString();

export function ActivatePriceListForm({
  priceList,
  onCancel,
  onSuccess,
}: ActivatePriceListFormProps) {
  const activatePriceList = useActivatePriceList();
  const today = new Date().toISOString().slice(0, 10);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ActivatePriceListFormValues>({
    resolver: zodResolver(activatePriceListSchema),
    defaultValues: {
      validFrom: today,
      validUntil: '',
    },
  });

  const onSubmit = handleSubmit((values) => {
    activatePriceList.mutate(
      {
        id: priceList.id,
        request: {
          validFromUtc: toUtcStartOfDay(values.validFrom),
          validUntilUtc: values.validUntil ? toUtcStartOfDay(values.validUntil) : null,
        },
      },
      { onSuccess },
    );
  });

  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <p className="modal-note">
        Al activar esta versión quedará disponible para resolver precios durante la vigencia
        definida. La activación usa una clave de idempotencia por seguridad.
      </p>
      <div className="form-grid">
        <label className="field">
          <span>Vigente desde</span>
          <input type="date" {...register('validFrom')} />
          {errors.validFrom ? <small>{errors.validFrom.message}</small> : null}
        </label>
        <label className="field">
          <span>Vigente hasta</span>
          <input type="date" {...register('validUntil')} />
          <span className="field-hint">Opcional. Dejalo vacío para vigencia abierta.</span>
          {errors.validUntil ? <small>{errors.validUntil.message}</small> : null}
        </label>
      </div>
      {activatePriceList.error ? (
        <div className="form-error">{getProblemMessage(activatePriceList.error)}</div>
      ) : null}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button
          className="button button-success"
          disabled={activatePriceList.isPending}
          type="submit"
        >
          {activatePriceList.isPending ? 'Activando...' : 'Activar versión'}
        </button>
      </div>
    </form>
  );
}
