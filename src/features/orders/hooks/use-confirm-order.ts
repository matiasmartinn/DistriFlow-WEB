import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { OrderDto } from 'shared/models/api-models';

import { ordersService } from '../services';
import { ordersQueryKeys } from './query-keys';

export const useConfirmOrder = () => {
  const queryClient = useQueryClient();

  return useMutation<OrderDto, ProblemDetails, string>({
    mutationFn: ordersService.confirm,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['stock'] });
    },
  });
};
