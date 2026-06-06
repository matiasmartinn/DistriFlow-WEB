import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { CustomerDto } from 'shared/models/api-models';

import { customersService } from '../services';
import type { CreateCustomerRequestDto } from '../services';
import { customersQueryKeys } from './query-keys';

export const useCreateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation<CustomerDto, ProblemDetails, CreateCustomerRequestDto>({
    mutationFn: customersService.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customersQueryKeys.all }),
  });
};
