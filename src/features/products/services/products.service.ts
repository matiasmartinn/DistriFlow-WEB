import { apiClient } from 'app/api';
import type { PagedResponseDto, ProductWithStockDto } from 'shared/models/api-models';

export interface SaveProductRequestDto {
  name: string;
  sku: string | null;
  saleUnit: string;
  basePrice: number;
}

export interface ProductDto {
  id: string;
  name: string;
  sku: string | null;
  saleUnit: string;
  basePrice: number;
  status: 'Active' | 'Discontinued';
}

export interface ProductListFilters {
  searchText?: string;
  status?: '' | 'Active' | 'Discontinued';
}

export const productsService = {
  getWithStock: ({ searchText = '', status = '' }: ProductListFilters = {}) =>
    apiClient
      .get<PagedResponseDto<ProductWithStockDto>>('/Products/with-stock', {
        params: {
          page: 1,
          pageSize: 100,
          searchText: searchText || undefined,
          status: status || undefined,
        },
      })
      .then((response) => response.data),
  create: (request: SaveProductRequestDto) =>
    apiClient.post<ProductDto>('/Products', request).then((response) => response.data),
  update: (id: string, request: SaveProductRequestDto) =>
    apiClient.put<void>(`/Products/${id}`, request).then((response) => response.data),
  discontinue: (id: string) =>
    apiClient.patch<void>(`/Products/${id}/discontinue`).then((response) => response.data),
  reactivate: (id: string) =>
    apiClient.patch<void>(`/Products/${id}/reactivate`).then((response) => response.data),
};
