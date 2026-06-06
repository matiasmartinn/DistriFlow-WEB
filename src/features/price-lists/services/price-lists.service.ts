import { apiClient } from 'app/api';
import type { PriceListDto } from 'shared/models/api-models';

export const priceListsService = {
  getAll: () => apiClient.get<PriceListDto[]>('/PriceLists').then((response) => response.data),
};
