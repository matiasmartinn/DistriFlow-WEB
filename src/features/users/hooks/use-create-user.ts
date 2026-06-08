import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { UserDto } from 'shared/models/api-models';

import { usersService } from '../services';
import type { CreateUserRequestDto } from '../services';
import { usersQueryKeys } from './query-keys';

export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation<UserDto, ProblemDetails, CreateUserRequestDto>({
    mutationFn: usersService.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersQueryKeys.all }),
  });
};
