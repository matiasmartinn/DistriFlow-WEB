import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { OrderDto } from 'shared/models/api-models';

import { ordersService } from '../services';
import { ordersQueryKeys } from './query-keys';

interface RemoveOrderLineMutation {
  id: string;
  productId: string;
  rowVersion: number;
}

export const useRemoveOrderLine = () => {
  const queryClient = useQueryClient();

  return useMutation<OrderDto, ProblemDetails, RemoveOrderLineMutation>({
    mutationFn: ({ id, productId, rowVersion }) =>
      ordersService.removeLine(id, productId, rowVersion),
    onError: (error) => {
      if (error.status === 409) {
        return queryClient.invalidateQueries({ queryKey: ordersQueryKeys.all });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ordersQueryKeys.all }),
  });
};
