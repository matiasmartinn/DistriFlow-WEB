import { apiClient } from 'app/api';
import type { PagedResponseDto, ProductWithStockDto, StockDto } from 'shared/models/api-models';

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

const createIdempotencyConfig = () => ({
  headers: {
    'Idempotency-Key': crypto.randomUUID(),
  },
});

export const stockService = {
  getAll: () =>
    apiClient
      .get<PagedResponseDto<ProductWithStockDto>>('/Products/with-stock', {
        params: { page: 1, pageSize: 100 },
      })
      .then((response) => response.data),
  increase: (productId: string, request: IncreaseStockRequestDto) =>
    apiClient
      .post<StockDto>(
        `/Stocks/by-product/${productId}/increase`,
        request,
        createIdempotencyConfig(),
      )
      .then((response) => response.data),
  adjust: (productId: string, request: AdjustStockRequestDto) =>
    apiClient
      .put<StockDto>(
        `/Stocks/by-product/${productId}/adjust`,
        request,
        createIdempotencyConfig(),
      )
      .then((response) => response.data),
};
