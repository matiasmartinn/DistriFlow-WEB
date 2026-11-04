import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type {
  PaginationRequest,
  PagedResponseDto,
  ProductWithStockDto,
  StockDto,
  StockMovementDto,
} from 'shared/models/api-models';

import { stockService } from '../services/stock.service';
import type {
  AdjustStockRequestDto,
  IncreaseStockRequestDto,
  StockMovementFilters,
} from '../services/stock.service';

export const stockQueryKey = ['stock', 'products'] as const;

export const stockMovementsQueryKey = (filters: StockMovementFilters) =>
  ['stock', 'movements', filters] as const;

export const useProductStock = (productId: string | undefined) =>
  useQuery<StockDto, ProblemDetails>({
    queryKey: ['stock', 'product', productId],
    queryFn: () => stockService.getByProduct(productId!),
    enabled: Boolean(productId),
  });

export const useStock = (pagination: PaginationRequest = {}) =>
  useQuery<PagedResponseDto<ProductWithStockDto>, ProblemDetails>({
    queryKey: [...stockQueryKey, pagination],
    queryFn: () => stockService.getAll(pagination),
  });

export const useStockMovements = (filters: StockMovementFilters, enabled: boolean) =>
  useQuery<PagedResponseDto<StockMovementDto>, ProblemDetails>({
    queryKey: stockMovementsQueryKey(filters),
    queryFn: () => stockService.getMovements(filters),
    enabled,
  });

type StockMutation =
  | {
      productId: string;
      operation: 'increase';
      request: IncreaseStockRequestDto;
    }
  | {
      productId: string;
      operation: 'adjust';
      request: AdjustStockRequestDto;
    };

export const useManageStock = () => {
  const queryClient = useQueryClient();

  return useMutation<StockDto, ProblemDetails, StockMutation>({
    mutationFn: ({ productId, operation, request }) =>
      operation === 'increase'
        ? stockService.increase(productId, request)
        : stockService.adjust(productId, request),
    onError: (error) => {
      if (error.status === 409) {
        return queryClient.invalidateQueries({ queryKey: stockQueryKey });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: stockQueryKey });
      queryClient.invalidateQueries({ queryKey: ['stock', 'movements'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};
