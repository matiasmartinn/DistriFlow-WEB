import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { OrderDto } from 'shared/models/api-models';

import { ordersService } from '../services';
import type { ConfirmOrderRequestDto } from '../services';
import { ordersQueryKeys } from './query-keys';

interface ConfirmOrderMutation {
  id: string;
  request: ConfirmOrderRequestDto;
}

export const useConfirmOrder = () => {
  const queryClient = useQueryClient();

  return useMutation<OrderDto, ProblemDetails, ConfirmOrderMutation>({
    mutationFn: ({ id, request }) => ordersService.confirm(id, request),
    onError: (error) => {
      if (error.status === 409) {
        return queryClient.invalidateQueries({ queryKey: ordersQueryKeys.all });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['stock'] });
    },
  });
};
