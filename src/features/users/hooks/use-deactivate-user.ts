import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { usersService } from '../services';
import { usersQueryKeys } from './query-keys';

export const useDeactivateUser = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, string>({
    mutationFn: usersService.deactivate,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersQueryKeys.all }),
  });
};
