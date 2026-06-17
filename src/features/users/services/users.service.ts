import { apiClient } from 'app/api';
import type { PagedResponseDto, UserDto, UserRole } from 'shared/models/api-models';

export interface UserListFilters {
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
  getPaged: ({ searchText = '', role = '', status = '' }: UserListFilters = {}) =>
    apiClient
      .get<PagedResponseDto<UserDto>>('/Users', {
        params: {
          page: 1,
          pageSize: 100,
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
