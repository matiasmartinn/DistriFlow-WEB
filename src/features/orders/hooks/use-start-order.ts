import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { OrderDto } from 'shared/models/api-models';

import { ordersService } from '../services';
import type { StartOrderRequestDto } from '../services';
import { ordersQueryKeys } from './query-keys';

export const useStartOrder = () => {
  const queryClient = useQueryClient();

  return useMutation<OrderDto, ProblemDetails, StartOrderRequestDto>({
    mutationFn: ordersService.start,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ordersQueryKeys.all }),
  });
};
