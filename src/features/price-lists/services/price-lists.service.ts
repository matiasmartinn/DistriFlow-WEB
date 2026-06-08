import { apiClient } from 'app/api';
import type { PriceListDto } from 'shared/models/api-models';

export interface SavePriceListRequestDto {
  name: string;
}

export interface SetProductPriceRequestDto {
  price: number;
}

export const priceListsService = {
  getAll: () => apiClient.get<PriceListDto[]>('/PriceLists').then((response) => response.data),
  getById: (id: string) =>
    apiClient.get<PriceListDto>(`/PriceLists/${id}`).then((response) => response.data),
  create: (request: SavePriceListRequestDto) =>
    apiClient.post<PriceListDto>('/PriceLists', request).then((response) => response.data),
  rename: (id: string, request: SavePriceListRequestDto) =>
    apiClient.put<void>(`/PriceLists/${id}/name`, request).then((response) => response.data),
  setProductPrice: (id: string, productId: string, request: SetProductPriceRequestDto) =>
    apiClient
      .put<void>(`/PriceLists/${id}/products/${productId}`, request)
      .then((response) => response.data),
  removeProduct: (id: string, productId: string) =>
    apiClient
      .delete<void>(`/PriceLists/${id}/products/${productId}`)
      .then((response) => response.data),
};
