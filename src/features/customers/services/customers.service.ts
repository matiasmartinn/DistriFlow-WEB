import { apiClient } from 'app/api';
import type { CustomerDto } from 'shared/models/api-models';

export const customersService = {
  getAll: () => apiClient.get<CustomerDto[]>('/Customers').then((response) => response.data),
};
