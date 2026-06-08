import type { UserListFilters } from '../services';

export const usersQueryKeys = {
  all: ['users'] as const,
  list: (filters: UserListFilters) => ['users', 'list', filters] as const,
};
