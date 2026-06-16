import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { PriceListDto } from 'shared/models/api-models';

import { priceListsService } from '../services';
import type { ActivatePriceListRequestDto } from '../services';
import { priceListsQueryKeys } from './query-keys';

interface ActivatePriceListMutation {
  id: string;
  request: ActivatePriceListRequestDto;
}

export const useActivatePriceList = () => {
  const queryClient = useQueryClient();

  return useMutation<PriceListDto, ProblemDetails, ActivatePriceListMutation>({
    mutationFn: ({ id, request }) => priceListsService.activate(id, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: priceListsQueryKeys.all }),
  });
};
