import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { productsService } from '../services';
import type { SaveProductRequestDto } from '../services';
import { productsQueryKeys } from './query-keys';

interface UpdateProductMutation {
  id: string;
  request: SaveProductRequestDto;
}

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, UpdateProductMutation>({
    mutationFn: ({ id, request }) => productsService.update(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ['stock'] });
    },
  });
};
