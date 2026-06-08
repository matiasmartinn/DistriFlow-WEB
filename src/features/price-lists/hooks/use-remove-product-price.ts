import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { priceListsService } from '../services';
import { priceListsQueryKeys } from './query-keys';

interface RemoveProductPriceMutation {
  id: string;
  productId: string;
}

export const useRemoveProductPrice = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, RemoveProductPriceMutation>({
    mutationFn: ({ id, productId }) => priceListsService.removeProduct(id, productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: priceListsQueryKeys.all }),
  });
};
