import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { customersService } from '../services';
import type { UpdateCustomerContactRequestDto } from '../services';
import { customersQueryKeys } from './query-keys';

interface UpdateCustomerContactMutation {
  id: string;
  request: UpdateCustomerContactRequestDto;
}

export const useUpdateCustomerContact = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, UpdateCustomerContactMutation>({
    mutationFn: ({ id, request }) => customersService.updateContact(id, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customersQueryKeys.all }),
  });
};
