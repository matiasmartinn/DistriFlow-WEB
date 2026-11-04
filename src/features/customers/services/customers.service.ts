import { apiClient } from 'app/api';
import type { CustomerDto, ResourceStatus, TaxCondition } from 'shared/models/api-models';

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
  zone: string | null;
  taxCondition: TaxCondition;
}

export interface UpdateCustomerContactRequestDto {
  email: string;
  phone: string;
  address: CustomerAddressRequestDto | null;
}

export interface UpdateCustomerCommercialInfoRequestDto {
  name?: string;
  zone: string | null;
  taxCondition: TaxCondition;
}

export interface DeactivateCustomerRequestDto {
  reason: string;
}

export interface CustomerListFilters {
  includeInactive?: boolean;
  status?: '' | ResourceStatus;
  taxCondition?: '' | TaxCondition;
  zone?: string;
}

export const customersService = {
  getAll: ({
    includeInactive = true,
    status = '',
    taxCondition = '',
    zone = '',
  }: CustomerListFilters = {}) =>
    apiClient
      .get<CustomerDto[]>('/Customers', {
        params: {
          includeInactive,
          status: status || undefined,
          taxCondition: taxCondition || undefined,
          zone: zone.trim() || undefined,
        },
      })
      .then((response) => response.data),
  create: (request: CreateCustomerRequestDto) =>
    apiClient.post<CustomerDto>('/Customers', request).then((response) => response.data),
  updateContact: (id: string, request: UpdateCustomerContactRequestDto) =>
    apiClient.put<void>(`/Customers/${id}/contact`, request).then((response) => response.data),
  updateCommercialInfo: (id: string, request: UpdateCustomerCommercialInfoRequestDto) =>
    apiClient
      .put<void>(`/Customers/${id}/commercial-info`, request)
      .then((response) => response.data),
  assignPriceList: (id: string, priceListId: string) =>
    apiClient
      .put<void>(`/Customers/${id}/price-list`, { priceListId })
      .then((response) => response.data),
  removePriceList: (id: string) =>
    apiClient.delete<void>(`/Customers/${id}/price-list`).then((response) => response.data),
  deactivate: (id: string, request: DeactivateCustomerRequestDto) =>
    apiClient
      .patch<void>(`/Customers/${id}/deactivate`, request)
      .then((response) => response.data),
  reactivate: (id: string) =>
    apiClient.patch<void>(`/Customers/${id}/reactivate`).then((response) => response.data),
};
