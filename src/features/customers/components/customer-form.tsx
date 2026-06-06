import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { getProblemMessage } from 'app/api';
import type { ProblemDetails } from 'app/api';
import type { CustomerDto, PriceListDto } from 'shared/models/api-models';

import { useCreateCustomer, useUpdateCustomerContact } from '../hooks';
import { customerSchema } from '../schema/customer.schema';
import type { CustomerFormValues } from '../schema/customer.schema';
import type { CustomerAddressRequestDto } from '../services';

interface CustomerFormProps {
  customer?: CustomerDto;
  canAssignPriceList: boolean;
  priceLists: PriceListDto[];
  priceListsError: ProblemDetails | null;
  isPriceListsLoading: boolean;
  onCancel: () => void;
  onSuccess: () => void;
}

const buildAddress = (values: CustomerFormValues): CustomerAddressRequestDto | null => {
  const hasAddress = Boolean(
    values.street.trim() || values.cityId.trim() || values.zipCode.trim(),
  );

  return hasAddress
    ? {
        street: values.street,
        cityId: Number(values.cityId),
        zipCode: values.zipCode.trim() || null,
      }
    : null;
};

export function CustomerForm({
  customer,
  canAssignPriceList,
  priceLists,
  priceListsError,
  isPriceListsLoading,
  onCancel,
  onSuccess,
}: CustomerFormProps) {
  const createCustomer = useCreateCustomer();
  const updateContact = useUpdateCustomerContact();
  const mutation = customer ? updateContact : createCustomer;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: customer?.name ?? '',
      email: customer?.email ?? '',
      phone: customer?.phone ?? '',
      street: customer?.street ?? '',
      cityId: customer?.cityId?.toString() ?? '',
      zipCode: customer?.zipCode ?? '',
      priceListId: customer?.priceListId ?? '',
    },
  });

  const onSubmit = handleSubmit((values) => {
    const contact = {
      email: values.email,
      phone: values.phone,
      address: buildAddress(values),
    };

    if (customer) {
      updateContact.mutate({ id: customer.id, request: contact }, { onSuccess });
      return;
    }

    createCustomer.mutate(
      {
        name: values.name,
        ...contact,
        priceListId: canAssignPriceList ? values.priceListId || null : null,
      },
      { onSuccess },
    );
  });

  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <label className="field">
        <span>Nombre</span>
        <input autoFocus={!customer} readOnly={Boolean(customer)} {...register('name')} />
        {customer ? (
          <span className="field-hint">El nombre no puede modificarse desde esta pantalla.</span>
        ) : null}
        {errors.name ? <small>{errors.name.message}</small> : null}
      </label>
      <div className="form-grid">
        <label className="field">
          <span>Email</span>
          <input autoFocus={Boolean(customer)} type="email" {...register('email')} />
          {errors.email ? <small>{errors.email.message}</small> : null}
        </label>
        <label className="field">
          <span>Teléfono</span>
          <input {...register('phone')} />
          {errors.phone ? <small>{errors.phone.message}</small> : null}
        </label>
      </div>
      <h3>Dirección opcional</h3>
      <label className="field">
        <span>Calle</span>
        <input {...register('street')} />
        {errors.street ? <small>{errors.street.message}</small> : null}
      </label>
      <div className="form-grid">
        <label className="field">
          <span>Id de ciudad</span>
          <input min="1" step="1" type="number" {...register('cityId')} />
          <span className="field-hint">Ingresá el identificador numérico de la ciudad.</span>
          {errors.cityId ? <small>{errors.cityId.message}</small> : null}
        </label>
        <label className="field">
          <span>Código postal</span>
          <input {...register('zipCode')} />
          {errors.zipCode ? <small>{errors.zipCode.message}</small> : null}
        </label>
      </div>
      {!customer && canAssignPriceList ? (
        <label className="field">
          <span>Lista de precios</span>
          <select disabled={isPriceListsLoading || Boolean(priceListsError)} {...register('priceListId')}>
            <option value="">Usar precio base</option>
            {priceLists.map((priceList) => (
              <option key={priceList.id} value={priceList.id}>
                {priceList.name}
              </option>
            ))}
          </select>
          {priceListsError ? (
            <span className="field-hint">No se pudieron cargar las listas de precios.</span>
          ) : null}
        </label>
      ) : null}
      {mutation.error ? <div className="form-error">{getProblemMessage(mutation.error)}</div> : null}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button className="button button-primary" disabled={mutation.isPending} type="submit">
          {mutation.isPending
            ? 'Guardando...'
            : customer
              ? 'Guardar contacto'
              : 'Crear cliente'}
        </button>
      </div>
    </form>
  );
}
