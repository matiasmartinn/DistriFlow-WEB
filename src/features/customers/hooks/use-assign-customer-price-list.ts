import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { customersService } from '../services';
import { customersQueryKeys } from './query-keys';

interface AssignCustomerPriceListMutation {
  id: string;
  priceListId: string | null;
}

export const useAssignCustomerPriceList = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, AssignCustomerPriceListMutation>({
    mutationFn: ({ id, priceListId }) =>
      priceListId
        ? customersService.assignPriceList(id, priceListId)
        : customersService.removePriceList(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customersQueryKeys.all }),
  });
};
