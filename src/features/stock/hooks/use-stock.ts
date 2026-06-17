import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { PagedResponseDto, ProductWithStockDto, StockDto } from 'shared/models/api-models';

import { stockService } from '../services/stock.service';
import type { AdjustStockRequestDto, IncreaseStockRequestDto } from '../services/stock.service';

export const stockQueryKey = ['stock', 'products'] as const;

export const useStock = () =>
  useQuery<PagedResponseDto<ProductWithStockDto>, ProblemDetails>({
    queryKey: stockQueryKey,
    queryFn: stockService.getAll,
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: stockQueryKey });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};
