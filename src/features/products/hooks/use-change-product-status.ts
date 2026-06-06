import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { productsService } from '../services';
import { productsQueryKeys } from './query-keys';

interface ChangeProductStatusMutation {
  id: string;
  action: 'discontinue' | 'reactivate';
}

export const useChangeProductStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, ChangeProductStatusMutation>({
    mutationFn: ({ id, action }) =>
      action === 'discontinue'
        ? productsService.discontinue(id)
        : productsService.reactivate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ['stock'] });
    },
  });
};
