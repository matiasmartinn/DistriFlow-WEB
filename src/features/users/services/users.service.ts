import { apiClient } from 'app/api';
import type { PagedResponseDto, UserDto, UserRole } from 'shared/models/api-models';

export interface CreateUserRequestDto {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export const usersService = {
  getPaged: () =>
    apiClient
      .get<PagedResponseDto<UserDto>>('/Users', { params: { page: 1, pageSize: 100 } })
      .then((response) => response.data),
  create: (request: CreateUserRequestDto) =>
    apiClient.post<UserDto>('/Users', request).then((response) => response.data),
};
