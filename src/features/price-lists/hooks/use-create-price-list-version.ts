import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { PriceListDto } from 'shared/models/api-models';

import { priceListsService } from '../services';
import { priceListsQueryKeys } from './query-keys';

export const useCreatePriceListVersion = () => {
  const queryClient = useQueryClient();

  return useMutation<PriceListDto, ProblemDetails, string>({
    mutationFn: priceListsService.createVersion,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: priceListsQueryKeys.all }),
  });
};
