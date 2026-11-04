import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { customersService } from '../services';
import type { UpdateCustomerCommercialInfoRequestDto } from '../services';
import { customersQueryKeys } from './query-keys';

interface UpdateCustomerCommercialInfoMutation {
  id: string;
  request: UpdateCustomerCommercialInfoRequestDto;
}

export const useUpdateCustomerCommercialInfo = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, UpdateCustomerCommercialInfoMutation>({
    mutationFn: ({ id, request }) => customersService.updateCommercialInfo(id, request),
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: customersQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: ['orders'] }),
    ]),
  });
};
