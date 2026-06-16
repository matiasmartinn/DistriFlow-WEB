import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { customersService } from '../services';
import { customersQueryKeys } from './query-keys';

export const useReactivateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, string>({
    mutationFn: customersService.reactivate,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customersQueryKeys.all }),
  });
};
