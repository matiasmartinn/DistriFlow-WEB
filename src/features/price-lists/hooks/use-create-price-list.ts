import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { PriceListDto } from 'shared/models/api-models';

import { priceListsService } from '../services';
import type { SavePriceListRequestDto } from '../services';
import { priceListsQueryKeys } from './query-keys';

export const useCreatePriceList = () => {
  const queryClient = useQueryClient();

  return useMutation<PriceListDto, ProblemDetails, SavePriceListRequestDto>({
    mutationFn: priceListsService.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: priceListsQueryKeys.all }),
  });
};
