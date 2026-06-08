import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { ProductDto } from 'shared/models/api-models';

import { productsService } from '../services';
import type { SaveProductRequestDto } from '../services';
import { productsQueryKeys } from './query-keys';

export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation<ProductDto, ProblemDetails, SaveProductRequestDto>({
    mutationFn: productsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ['stock'] });
    },
  });
};
