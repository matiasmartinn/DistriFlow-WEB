import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { getProblemMessage } from 'app/api';
import type { ProblemDetails } from 'app/api';
import type { DistributorConfigurationDto } from 'shared/models/api-models';
import { formatDate } from 'shared/utils/formatters';

import {
  distributorConfigurationSchema,
  type DistributorConfigurationFormValues,
} from '../schema/distributor-configuration.schema';
import type { UpdateDistributorConfigurationRequestDto } from '../services';

interface DistributorConfigurationFormProps {
  configuration: DistributorConfigurationDto;
  error: ProblemDetails | null;
  isSubmitting: boolean;
  onSubmit: (request: UpdateDistributorConfigurationRequestDto) => void;
}

const stockPolicyLabel = {
  RequireAvailableStock: 'Exigir stock disponible',
  AllowNegativeStock: 'Permitir stock negativo',
};

const priceFallbackPolicyLabel = {
  UseLastValidPrice: 'Usar último precio válido',
  RejectOrder: 'Rechazar pedido sin precio vigente',
};

export function DistributorConfigurationForm({
  configuration,
  error,
  isSubmitting,
  onSubmit,
}: DistributorConfigurationFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<DistributorConfigurationFormValues>({
    resolver: zodResolver(distributorConfigurationSchema),
    defaultValues: {
      stockPolicy: configuration.stockPolicy,
      priceFallbackPolicy: configuration.priceFallbackPolicy,
      orderNumberPrefix: configuration.orderNumberPrefix ?? '',
      nextOrderNumber: configuration.nextOrderNumber,
      timeZone: configuration.timeZone,
    },
  });

  useEffect(() => {
    reset({
      stockPolicy: configuration.stockPolicy,
      priceFallbackPolicy: configuration.priceFallbackPolicy,
      orderNumberPrefix: configuration.orderNumberPrefix ?? '',
      nextOrderNumber: configuration.nextOrderNumber,
      timeZone: configuration.timeZone,
    });
  }, [configuration, reset]);

  const submitForm = handleSubmit((values) => {
    const orderNumberPrefix = values.orderNumberPrefix?.trim();

    onSubmit({
      stockPolicy: values.stockPolicy,
      priceFallbackPolicy: values.priceFallbackPolicy,
      orderNumberPrefix: orderNumberPrefix ? orderNumberPrefix : null,
      nextOrderNumber: values.nextOrderNumber,
      timeZone: values.timeZone,
    });
  });

  return (
    <form className="form-stack" onSubmit={submitForm}>
      <p className="modal-note">
        Esta configuración define reglas operativas del tenant. Afecta validaciones de stock,
        resolución de precios y numeración de nuevos pedidos.
      </p>

      <div className="form-grid">
        <label className="field">
          <span>Política de stock</span>
          <select {...register('stockPolicy')}>
            {Object.entries(stockPolicyLabel).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {errors.stockPolicy ? <small>{errors.stockPolicy.message}</small> : null}
        </label>

        <label className="field">
          <span>Política de precios</span>
          <select {...register('priceFallbackPolicy')}>
            {Object.entries(priceFallbackPolicyLabel).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {errors.priceFallbackPolicy ? (
            <small>{errors.priceFallbackPolicy.message}</small>
          ) : null}
        </label>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>Prefijo de pedido</span>
          <input placeholder="PED" {...register('orderNumberPrefix')} />
          <span className="field-hint">
            Opcional. Se usa como prefijo visible para los nuevos pedidos.
          </span>
          {errors.orderNumberPrefix ? <small>{errors.orderNumberPrefix.message}</small> : null}
        </label>

        <label className="field">
          <span>Próximo número de pedido</span>
          <input min={1} type="number" {...register('nextOrderNumber', { valueAsNumber: true })} />
          {errors.nextOrderNumber ? <small>{errors.nextOrderNumber.message}</small> : null}
        </label>
      </div>

      <label className="field">
        <span>Zona horaria</span>
        <select {...register('timeZone')}>
          <option value="America/Argentina/Buenos_Aires">America/Argentina/Buenos_Aires</option>
          <option value="America/Montevideo">America/Montevideo</option>
          <option value="America/Santiago">America/Santiago</option>
        </select>
        {errors.timeZone ? <small>{errors.timeZone.message}</small> : null}
      </label>

      <div className="summary-box">
        <span>Configuración actual</span>
        <strong>{stockPolicyLabel[configuration.stockPolicy]}</strong>
        <span>Precios</span>
        <strong>{priceFallbackPolicyLabel[configuration.priceFallbackPolicy]}</strong>
        <span>Última actualización</span>
        <strong>
          {configuration.updatedAtUtc
            ? formatDate(configuration.updatedAtUtc)
            : formatDate(configuration.createdAtUtc)}
        </strong>
      </div>

      {error ? <div className="form-error">{getProblemMessage(error)}</div> : null}

      <div className="form-actions">
        <span className="field-hint">
          Guardá sólo si querés aplicar estas reglas para las próximas operaciones.
        </span>
        <button
          className="button button-primary"
          disabled={isSubmitting || !isDirty}
          type="submit"
        >
          {isSubmitting ? 'Guardando...' : 'Guardar configuración'}
        </button>
      </div>
    </form>
  );
}
