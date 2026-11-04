import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { PagedResponseDto, UserDto } from 'shared/models/api-models';

import { usersService } from '../services';
import type { UserListFilters } from '../services';
import { usersQueryKeys } from './query-keys';

export const useUsers = (filters: UserListFilters = {}, enabled = true) =>
  useQuery<PagedResponseDto<UserDto>, ProblemDetails>({
    queryKey: usersQueryKeys.list(filters),
    queryFn: () => usersService.getPaged(filters),
    enabled,
  });

export const useUserCatalog = (enabled: boolean) =>
  useQuery<UserDto[], ProblemDetails>({
    queryKey: ['users', 'catalog'],
    queryFn: usersService.getCatalog,
    enabled,
  });
