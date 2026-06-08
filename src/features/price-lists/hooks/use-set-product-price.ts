import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { priceListsService } from '../services';
import type { SetProductPriceRequestDto } from '../services';
import { priceListsQueryKeys } from './query-keys';

interface SetProductPriceMutation {
  id: string;
  productId: string;
  request: SetProductPriceRequestDto;
}

export const useSetProductPrice = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, SetProductPriceMutation>({
    mutationFn: ({ id, productId, request }) =>
      priceListsService.setProductPrice(id, productId, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: priceListsQueryKeys.all }),
  });
};
