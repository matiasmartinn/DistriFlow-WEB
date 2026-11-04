import { apiClient } from 'app/api';
import type { PaginationRequest, PagedResponseDto, UserDto, UserRole } from 'shared/models/api-models';

export interface UserListFilters extends PaginationRequest {
  searchText?: string;
  role?: '' | UserRole;
  status?: '' | 'Active' | 'Inactive';
}

export interface CreateUserRequestDto {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface ChangeUserRoleRequestDto {
  role: UserRole;
}

export interface DeactivateUserRequestDto {
  reason: string;
}

export const usersService = {
  getCatalog: async (): Promise<UserDto[]> => {
    const users: UserDto[] = [];
    let page = 1;
    let totalPages: number;
    do {
      const result = await usersService.getPaged({ page, pageSize: 100 });
      users.push(...result.items);
      totalPages = result.totalPages;
      page++;
    } while (page <= totalPages);
    return users;
  },
  getPaged: ({ searchText = '', role = '', status = '', page = 1, pageSize = 20 }: UserListFilters = {}) =>
    apiClient
      .get<PagedResponseDto<UserDto>>('/Users', {
        params: {
          page,
          pageSize,
          searchText: searchText || undefined,
          role: role || undefined,
          status: status || undefined,
        },
      })
      .then((response) => response.data),
  create: (request: CreateUserRequestDto) =>
    apiClient.post<UserDto>('/Users', request).then((response) => response.data),
  changeRole: (id: string, request: ChangeUserRoleRequestDto) =>
    apiClient.patch<void>(`/Users/${id}/role`, request).then((response) => response.data),
  deactivate: (id: string, request: DeactivateUserRequestDto) =>
    apiClient.patch<void>(`/Users/${id}/deactivate`, request).then((response) => response.data),
  reactivate: (id: string) =>
    apiClient.patch<void>(`/Users/${id}/reactivate`).then((response) => response.data),
};
