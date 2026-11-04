import { apiClient } from 'app/api';
import { idempotentRequest } from 'app/api/idempotency';
import type {
  PaginationRequest,
  PagedResponseDto,
  ProductWithStockDto,
  StockDto,
} from 'shared/models/api-models';

export interface IncreaseStockRequestDto {
  amount: number;
  isInitialLoad: boolean;
  reason: string | null;
}

export interface AdjustStockRequestDto {
  amount: number;
  rowVersion: number;
  reason: string;
}

export const stockService = {
  getByProduct: (productId: string) => apiClient
    .get<StockDto>(`/Stocks/by-product/${productId}`)
    .then((response) => response.data),
  getAll: ({ page = 1, pageSize = 20 }: PaginationRequest = {}) =>
    apiClient
      .get<PagedResponseDto<ProductWithStockDto>>('/Products/with-stock', {
        params: { page, pageSize },
      })
      .then((response) => response.data),
  increase: (productId: string, request: IncreaseStockRequestDto) =>
    idempotentRequest(`/Stocks/by-product/${productId}/increase`, request, (config) => apiClient
      .post<StockDto>(
        `/Stocks/by-product/${productId}/increase`,
        request,
        config,
      )
      .then((response) => response.data)),
  adjust: (productId: string, request: AdjustStockRequestDto) =>
    idempotentRequest(`/Stocks/by-product/${productId}/adjust`, request, (config) => apiClient
      .put<StockDto>(
        `/Stocks/by-product/${productId}/adjust`,
        request,
        config,
      )
      .then((response) => response.data)),
};
