import { apiClient } from 'app/api';
import type { PaginationRequest, PagedResponseDto, ProductDto, ProductWithStockDto } from 'shared/models/api-models';

export interface SaveProductRequestDto {
  name: string;
  sku: string | null;
  saleUnit: string;
  basePrice: number;
}

export interface ProductListFilters extends PaginationRequest {
  searchText?: string;
  status?: '' | 'Active' | 'Discontinued';
}

export const productsService = {
  getAll: () => apiClient.get<ProductDto[]>('/Products').then((response) => response.data),
  getWithStock: ({ searchText = '', status = '', page = 1, pageSize = 20 }: ProductListFilters = {}) =>
    apiClient
      .get<PagedResponseDto<ProductWithStockDto>>('/Products/with-stock', {
        params: {
          page,
          pageSize,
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
