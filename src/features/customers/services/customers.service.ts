import { apiClient } from 'app/api';
import type { CustomerDto } from 'shared/models/api-models';

export interface CustomerAddressRequestDto {
  street: string;
  cityId: number;
  zipCode: string | null;
}

export interface CreateCustomerRequestDto {
  name: string;
  email: string;
  phone: string;
  address: CustomerAddressRequestDto | null;
  priceListId: string | null;
}

export interface UpdateCustomerContactRequestDto {
  email: string;
  phone: string;
  address: CustomerAddressRequestDto | null;
}

export const customersService = {
  getAll: () => apiClient.get<CustomerDto[]>('/Customers').then((response) => response.data),
  create: (request: CreateCustomerRequestDto) =>
    apiClient.post<CustomerDto>('/Customers', request).then((response) => response.data),
  updateContact: (id: string, request: UpdateCustomerContactRequestDto) =>
    apiClient.put<void>(`/Customers/${id}/contact`, request).then((response) => response.data),
  assignPriceList: (id: string, priceListId: string) =>
    apiClient
      .put<void>(`/Customers/${id}/price-list`, { priceListId })
      .then((response) => response.data),
  removePriceList: (id: string) =>
    apiClient.delete<void>(`/Customers/${id}/price-list`).then((response) => response.data),
  deactivate: (id: string) =>
    apiClient.patch<void>(`/Customers/${id}/deactivate`).then((response) => response.data),
};
