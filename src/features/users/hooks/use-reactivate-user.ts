import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { usersService } from '../services';
import { usersQueryKeys } from './query-keys';

export const useReactivateUser = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, string>({
    mutationFn: usersService.reactivate,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersQueryKeys.all }),
  });
};
