import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { getProblemMessage } from 'app/api';
import type { ProblemDetails } from 'app/api';
import type { CustomerDto, PriceListDto, TaxCondition } from 'shared/models/api-models';

import {
  useCreateCustomer,
  useUpdateCustomerCommercialInfo,
  useUpdateCustomerContact,
} from '../hooks';
import { customerSchema } from '../schema/customer.schema';
import type { CustomerFormValues } from '../schema/customer.schema';
import type {
  CustomerAddressRequestDto,
  UpdateCustomerCommercialInfoRequestDto,
  UpdateCustomerContactRequestDto,
} from '../services';

interface CustomerFormProps {
  customer?: CustomerDto;
  canAssignPriceList: boolean;
  priceLists: PriceListDto[];
  priceListsError: ProblemDetails | null;
  isPriceListsLoading: boolean;
  onCancel: () => void;
  onSuccess: () => void;
}

const taxConditionLabel: Record<TaxCondition, string> = {
  FinalConsumer: 'Consumidor final',
  Monotributo: 'Monotributo',
  RegisteredResponsible: 'Responsable inscripto',
  Exempt: 'Exento',
};

const buildAddress = (values: CustomerFormValues): CustomerAddressRequestDto | null => {
  const street = values.street.trim();
  const zipCode = values.zipCode.trim();
  const hasAddress = Boolean(street || values.cityId.trim() || zipCode);

  return hasAddress
    ? {
        street,
        cityId: Number(values.cityId),
        zipCode: zipCode || null,
      }
    : null;
};

const buildCommercialInfo = (
  values: CustomerFormValues,
): UpdateCustomerCommercialInfoRequestDto => ({
  name: values.name,
  zone: values.zone.trim() || null,
  taxCondition: values.taxCondition,
});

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
  const updateCommercialInfo = useUpdateCustomerCommercialInfo();
  const isSubmitting =
    createCustomer.isPending || updateContact.isPending || updateCommercialInfo.isPending;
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
      zone: customer?.zone ?? '',
      taxCondition: customer?.taxCondition ?? 'FinalConsumer',
      street: customer?.street ?? '',
      cityId: customer?.cityId?.toString() ?? '',
      zipCode: customer?.zipCode ?? '',
      priceListId: customer?.priceListId ?? '',
    },
  });

  const onSubmit = handleSubmit((values) => {
    const contact: UpdateCustomerContactRequestDto = {
      email: values.email,
      phone: values.phone,
      address: buildAddress(values),
    };
    const commercialInfo = buildCommercialInfo(values);

    if (customer) {
      updateContact.mutate(
        { id: customer.id, request: contact },
        {
          onSuccess: () => {
            if (!canAssignPriceList) {
              onSuccess();
              return;
            }

            updateCommercialInfo.mutate(
              { id: customer.id, request: commercialInfo },
              { onSuccess },
            );
          },
        },
      );
      return;
    }

    createCustomer.mutate(
      {
        name: values.name,
        ...contact,
        ...commercialInfo,
        priceListId: canAssignPriceList ? values.priceListId || null : null,
      },
      { onSuccess },
    );
  });

  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <label className="field">
        <span>Nombre</span>
        <input autoFocus={!customer || canAssignPriceList} maxLength={200} readOnly={Boolean(customer) && !canAssignPriceList} {...register('name')} />
        {customer && !canAssignPriceList ? (
          <span className="field-hint">El administrador puede corregir el nombre del cliente.</span>
        ) : null}
        {errors.name ? <small>{errors.name.message}</small> : null}
      </label>
      <div className="form-grid">
        <label className="field">
          <span>Email</span>
          <input autoFocus={Boolean(customer) && !canAssignPriceList} type="email" {...register('email')} />
          {errors.email ? <small>{errors.email.message}</small> : null}
        </label>
        <label className="field">
          <span>Teléfono</span>
          <input {...register('phone')} />
          {errors.phone ? <small>{errors.phone.message}</small> : null}
        </label>
      </div>

      <h3>Datos comerciales</h3>
      <div className="form-grid">
        <label className="field">
          <span>Condición fiscal</span>
          <select disabled={Boolean(customer) && !canAssignPriceList} {...register('taxCondition')}>
            {Object.entries(taxConditionLabel).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {errors.taxCondition ? <small>{errors.taxCondition.message}</small> : null}
        </label>
        <label className="field">
          <span>Zona</span>
          <input
            readOnly={Boolean(customer) && !canAssignPriceList}
            placeholder="Centro, Norte, Ruta 2..."
            {...register('zone')}
          />
          <span className="field-hint">Opcional. Se usa para segmentar la cartera.</span>
          {errors.zone ? <small>{errors.zone.message}</small> : null}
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
              <option key={priceList.id} value={priceList.seriesId}>
                {priceList.name}
              </option>
            ))}
          </select>
          {priceListsError ? (
            <span className="field-hint">No se pudieron cargar las listas de precios.</span>
          ) : null}
        </label>
      ) : null}
      {createCustomer.error ? (
        <div className="form-error">{getProblemMessage(createCustomer.error)}</div>
      ) : null}
      {updateContact.error ? (
        <div className="form-error">{getProblemMessage(updateContact.error)}</div>
      ) : null}
      {updateCommercialInfo.error ? (
        <div className="form-error">{getProblemMessage(updateCommercialInfo.error)}</div>
      ) : null}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button className="button button-primary" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Guardando...' : customer ? 'Guardar cliente' : 'Crear cliente'}
        </button>
      </div>
    </form>
  );
}
