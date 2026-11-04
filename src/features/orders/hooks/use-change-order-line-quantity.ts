import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { OrderDto } from 'shared/models/api-models';

import { ordersService } from '../services';
import type { ChangeOrderLineQuantityRequestDto } from '../services';
import { ordersQueryKeys } from './query-keys';

interface ChangeOrderLineQuantityMutation {
  id: string;
  productId: string;
  request: ChangeOrderLineQuantityRequestDto;
}

export const useChangeOrderLineQuantity = () => {
  const queryClient = useQueryClient();

  return useMutation<OrderDto, ProblemDetails, ChangeOrderLineQuantityMutation>({
    mutationFn: ({ id, productId, request }) =>
      ordersService.changeLineQuantity(id, productId, request),
    onError: (error) => {
      if (error.status === 409) {
        return queryClient.invalidateQueries({ queryKey: ordersQueryKeys.all });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ordersQueryKeys.all }),
  });
};
