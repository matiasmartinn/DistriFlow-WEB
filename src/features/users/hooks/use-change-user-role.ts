import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';

import { usersService } from '../services';
import type { ChangeUserRoleRequestDto } from '../services';
import { usersQueryKeys } from './query-keys';

interface ChangeUserRoleMutation {
  id: string;
  request: ChangeUserRoleRequestDto;
}

export const useChangeUserRole = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ProblemDetails, ChangeUserRoleMutation>({
    mutationFn: ({ id, request }) => usersService.changeRole(id, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersQueryKeys.all }),
  });
};
