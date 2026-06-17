import { apiClient } from 'app/api';
import type {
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
  getMovements: ({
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
