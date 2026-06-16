import { apiClient } from 'app/api';
import type { PriceListDto } from 'shared/models/api-models';

export interface SavePriceListRequestDto {
  name: string;
}

export interface SetProductPriceRequestDto {
  price: number;
}

export interface ActivatePriceListRequestDto {
  validFromUtc: string;
  validUntilUtc: string | null;
}

const createIdempotencyConfig = () => ({
  headers: {
    'Idempotency-Key': crypto.randomUUID(),
  },
});

export const priceListsService = {
  getAll: (includeInactive = false) =>
    apiClient
      .get<PriceListDto[]>('/PriceLists', {
        params: { includeInactive },
      })
      .then((response) => response.data),
  getById: (id: string) =>
    apiClient.get<PriceListDto>(`/PriceLists/${id}`).then((response) => response.data),
  getVersions: (id: string) =>
    apiClient.get<PriceListDto[]>(`/PriceLists/${id}/versions`).then((response) => response.data),
  create: (request: SavePriceListRequestDto) =>
    apiClient.post<PriceListDto>('/PriceLists', request).then((response) => response.data),
  createVersion: (id: string) =>
    apiClient.post<PriceListDto>(`/PriceLists/${id}/versions`).then((response) => response.data),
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
  activate: (id: string, request: ActivatePriceListRequestDto) =>
    apiClient
      .patch<PriceListDto>(`/PriceLists/${id}/activate`, request, createIdempotencyConfig())
      .then((response) => response.data),
  deactivate: (id: string) =>
    apiClient.patch<void>(`/PriceLists/${id}/deactivate`).then((response) => response.data),
};
