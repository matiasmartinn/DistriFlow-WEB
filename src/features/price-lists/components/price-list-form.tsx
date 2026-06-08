import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { getProblemMessage } from 'app/api';
import type { PriceListDto } from 'shared/models/api-models';

import { useCreatePriceList, useRenamePriceList } from '../hooks';
import { priceListSchema } from '../schema/price-list.schema';
import type { PriceListFormValues } from '../schema/price-list.schema';

interface PriceListFormProps {
  priceList?: PriceListDto;
  onCancel: () => void;
  onSuccess: () => void;
}

export function PriceListForm({ priceList, onCancel, onSuccess }: PriceListFormProps) {
  const createPriceList = useCreatePriceList();
  const renamePriceList = useRenamePriceList();
  const mutation = priceList ? renamePriceList : createPriceList;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PriceListFormValues>({
    resolver: zodResolver(priceListSchema),
    defaultValues: { name: priceList?.name ?? '' },
  });

  const onSubmit = handleSubmit((values) => {
    const request = { name: values.name };

    if (priceList) {
      renamePriceList.mutate({ id: priceList.id, request }, { onSuccess });
      return;
    }

    createPriceList.mutate(request, { onSuccess });
  });

  return (
    <form className="form-stack" onSubmit={onSubmit}>
      <label className="field">
        <span>Nombre</span>
        <input autoFocus {...register('name')} />
        {errors.name ? <small>{errors.name.message}</small> : null}
      </label>
      {mutation.error ? <div className="form-error">{getProblemMessage(mutation.error)}</div> : null}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button className="button button-primary" disabled={mutation.isPending} type="submit">
          {mutation.isPending
            ? 'Guardando...'
            : priceList
              ? 'Guardar nombre'
              : 'Crear lista'}
        </button>
      </div>
    </form>
  );
}
