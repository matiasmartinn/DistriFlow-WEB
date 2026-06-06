import { apiClient } from 'app/api';
import type { PagedResponseDto, ProductWithStockDto, StockDto } from 'shared/models/api-models';

export const stockService = {
  getAll: () =>
    apiClient
      .get<PagedResponseDto<ProductWithStockDto>>('/Products/with-stock', {
        params: { page: 1, pageSize: 100 },
      })
      .then((response) => response.data),
  increase: (productId: string, amount: number) =>
    apiClient
      .post<StockDto>(`/Stocks/by-product/${productId}/increase`, { amount })
      .then((response) => response.data),
  adjust: (productId: string, amount: number) =>
    apiClient
      .put<StockDto>(`/Stocks/by-product/${productId}/adjust`, { amount })
      .then((response) => response.data),
};
