import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { OrderDto } from 'shared/models/api-models';

import { ordersService } from '../services';
import { ordersQueryKeys } from './query-keys';

interface RemoveOrderLineMutation {
  id: string;
  productId: string;
}

export const useRemoveOrderLine = () => {
  const queryClient = useQueryClient();

  return useMutation<OrderDto, ProblemDetails, RemoveOrderLineMutation>({
    mutationFn: ({ id, productId }) => ordersService.removeLine(id, productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ordersQueryKeys.all }),
  });
};
