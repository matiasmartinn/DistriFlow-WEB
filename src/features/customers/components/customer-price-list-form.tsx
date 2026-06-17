import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { getProblemMessage } from 'app/api';
import type { ProblemDetails } from 'app/api';
import type { CustomerDto, PriceListDto } from 'shared/models/api-models';

import { useAssignCustomerPriceList } from '../hooks';
import { customerPriceListSchema } from '../schema/customer-price-list.schema';
import type { CustomerPriceListFormValues } from '../schema/customer-price-list.schema';

interface CustomerPriceListFormProps {
  customer: CustomerDto;
  priceLists: PriceListDto[];
  priceListsError: ProblemDetails | null;
  isPriceListsLoading: boolean;
  onCancel: () => void;
  onSuccess: () => void;
}

export function CustomerPriceListForm({
  customer,
  priceLists,
  priceListsError,
  isPriceListsLoading,
  onCancel,
  onSuccess,
}: CustomerPriceListFormProps) {
  const assignPriceList = useAssignCustomerPriceList();
  const { register, handleSubmit } = useForm<CustomerPriceListFormValues>({
    resolver: zodResolver(customerPriceListSchema),
    defaultValues: { priceListId: customer.priceListId ?? '' },
  });

  const onSubmit = handleSubmit((values) => {
    assignPriceList.mutate(
      { id: customer.id, priceListId: values.priceListId || null },
      { onSuccess },
    );
  });

  return (
    <form className="form-stack" onSubmit={onSubmit}>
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
      </label>
      {priceListsError ? (
        <div className="form-error">{getProblemMessage(priceListsError)}</div>
      ) : null}
      {assignPriceList.error ? (
        <div className="form-error">{getProblemMessage(assignPriceList.error)}</div>
      ) : null}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button
          className="button button-primary"
          disabled={assignPriceList.isPending || isPriceListsLoading || Boolean(priceListsError)}
          type="submit"
        >
          {assignPriceList.isPending ? 'Guardando...' : 'Guardar lista'}
        </button>
      </div>
    </form>
  );
}
