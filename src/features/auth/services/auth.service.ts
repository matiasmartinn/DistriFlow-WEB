import { apiClient } from 'app/api';
import type {
  CurrentUserDto,
  LoginResponseDto,
  RegisterDistributorResponseDto,
} from 'shared/models/api-models';

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface RegisterDistributorRequestDto {
  distributor: {
    name: string;
    email: string;
    phone: string;
  };
  administrator: {
    name: string;
    email: string;
    password: string;
  };
}

export const authService = {
  login: (request: LoginRequestDto) =>
    apiClient.post<LoginResponseDto>('/Auth/login', request).then((response) => response.data),
  getCurrent: () => apiClient.get<CurrentUserDto>('/Auth/me').then((response) => response.data),
  updateCurrentName: (request: { name: string }) =>
    apiClient.put<CurrentUserDto>('/Auth/me/name', request).then((response) => response.data),
  registerDistributor: (request: RegisterDistributorRequestDto) =>
    apiClient
      .post<RegisterDistributorResponseDto>('/Distributors', request)
      .then((response) => response.data),
};
