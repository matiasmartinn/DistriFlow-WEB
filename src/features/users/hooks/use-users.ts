import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { PagedResponseDto, UserDto } from 'shared/models/api-models';

import { usersService } from '../services/users.service';
import type { CreateUserRequestDto } from '../services/users.service';

const usersQueryKey = ['users'] as const;

export const useUsers = (enabled = true) =>
  useQuery<PagedResponseDto<UserDto>, ProblemDetails>({
    queryKey: usersQueryKey,
    queryFn: usersService.getPaged,
    enabled,
  });

export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation<UserDto, ProblemDetails, CreateUserRequestDto>({
    mutationFn: usersService.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersQueryKey }),
  });
};
