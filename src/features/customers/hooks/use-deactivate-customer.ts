import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { customersService } from '../services';
import type { DeactivateCustomerRequestDto } from '../services';
import { customersQueryKeys } from './query-keys';

interface DeactivateCustomerMutation {
  id: string;
  request: DeactivateCustomerRequestDto;
}

export const useDeactivateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, DeactivateCustomerMutation>({
    mutationFn: ({ id, request }) => customersService.deactivate(id, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customersQueryKeys.all }),
  });
};
