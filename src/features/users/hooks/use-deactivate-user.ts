import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { usersService } from '../services';
import type { DeactivateUserRequestDto } from '../services';
import { usersQueryKeys } from './query-keys';

interface DeactivateUserMutation {
  id: string;
  request: DeactivateUserRequestDto;
}

export const useDeactivateUser = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, DeactivateUserMutation>({
    mutationFn: ({ id, request }) => usersService.deactivate(id, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersQueryKeys.all }),
  });
};
