import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { priceListsService } from '../services';
import type { SavePriceListRequestDto } from '../services';
import { priceListsQueryKeys } from './query-keys';

interface RenamePriceListMutation {
  id: string;
  request: SavePriceListRequestDto;
}

export const useRenamePriceList = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, RenamePriceListMutation>({
    mutationFn: ({ id, request }) => priceListsService.rename(id, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: priceListsQueryKeys.all }),
  });
};
