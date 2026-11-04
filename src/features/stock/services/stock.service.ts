import { apiClient } from 'app/api';
import { idempotentRequest } from 'app/api/idempotency';
import type {
  PaginationRequest,
  PagedResponseDto,
  ProductWithStockDto,
  StockDto,
  StockMovementDto,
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

export interface StockMovementFilters {
  productId?: string;
  dateFrom?: string;
  dateTo?: string;
  referenceType?: string;
}

const asDateBoundary = (value: string | undefined, endOfDay = false) =>
  value
    ? new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}`).toISOString()
    : undefined;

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
      .then((response) => response.data)),  getMovements: ({
    productId = '',
    dateFrom = '',
    dateTo = '',
    referenceType = '',
  }: StockMovementFilters = {}) =>
    apiClient
      .get<PagedResponseDto<StockMovementDto>>('/Stocks/movements', {
        params: {
          productId: productId || undefined,
          dateFrom: asDateBoundary(dateFrom),
          dateTo: asDateBoundary(dateTo, true),
          referenceType: referenceType || undefined,
          page: 1,
          pageSize: 100,
        },
      })
      .then((response) => response.data),
};
