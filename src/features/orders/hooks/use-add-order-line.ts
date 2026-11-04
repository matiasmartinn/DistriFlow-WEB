import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { OrderDto } from 'shared/models/api-models';

import { ordersService } from '../services';
import type { OrderLineRequestDto } from '../services';
import { ordersQueryKeys } from './query-keys';

interface AddOrderLineMutation {
  id: string;
  request: OrderLineRequestDto;
}

export const useAddOrderLine = () => {
  const queryClient = useQueryClient();

  return useMutation<OrderDto, ProblemDetails, AddOrderLineMutation>({
    mutationFn: ({ id, request }) => ordersService.addLine(id, request),
    onError: (error) => {
      if (error.status === 409) {
        return queryClient.invalidateQueries({ queryKey: ordersQueryKeys.all });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ordersQueryKeys.all }),
  });
};
