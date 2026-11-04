import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { getProblemMessage } from 'app/api';
import type { ProblemDetails } from 'app/api';
import type { CustomerDto, OrderDto } from 'shared/models/api-models';

import { useStartOrder } from '../hooks';
import { startOrderSchema } from '../schema/start-order.schema';
import type { StartOrderFormValues } from '../schema/start-order.schema';

interface StartOrderFormProps {
  customers: CustomerDto[];
  customersError: ProblemDetails | null;
  isCustomersLoading: boolean;
  onCancel: () => void;
  onSuccess: (order: OrderDto) => void;
}

export function StartOrderForm({
  customers,
  customersError,
  isCustomersLoading,
  onCancel,
  onSuccess,
}: StartOrderFormProps) {
  const startOrder = useStartOrder();
  const activeCustomers = customers.filter((customer) => customer.status === 'Active');
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StartOrderFormValues>({
    resolver: zodResolver(startOrderSchema),
    defaultValues: { customerId: '' },
  });

  const onSubmit = handleSubmit((values) => {
    startOrder.mutate({ customerId: values.customerId }, { onSuccess });
  });

  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <label className="field">
        <span>Cliente</span>
        <select
          autoFocus
          disabled={isCustomersLoading || Boolean(customersError)}
          {...register('customerId')}
        >
          <option value="">Seleccionar cliente activo</option>
          {activeCustomers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
            </option>
          ))}
        </select>
        {errors.customerId ? <small>{errors.customerId.message}</small> : null}
        {!isCustomersLoading && !customersError && !activeCustomers.length ? (
          <span className="field-hint">No hay clientes activos disponibles para iniciar pedidos.</span>
        ) : null}
      </label>
      <p className="modal-note">
        El pedido se crea como borrador y queda asociado a tu usuario como responsable.
        Después podrás agregar productos y continuar editándolo.
      </p>
      {customersError ? <div className="form-error">{getProblemMessage(customersError)}</div> : null}
      {startOrder.error ? (
        <div className="form-error">{getProblemMessage(startOrder.error)}</div>
      ) : null}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button
          className="button button-primary"
          disabled={
            startOrder.isPending ||
            isCustomersLoading ||
            Boolean(customersError) ||
            !activeCustomers.length
          }
          type="submit"
        >
          {startOrder.isPending ? 'Creando...' : 'Crear borrador'}
        </button>
      </div>
    </form>
  );
}
