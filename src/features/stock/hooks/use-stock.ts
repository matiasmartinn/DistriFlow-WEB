import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { PagedResponseDto, ProductWithStockDto, StockDto } from 'shared/models/api-models';

import { stockService } from '../services/stock.service';

export const stockQueryKey = ['stock', 'products'] as const;

export const useStock = () =>
  useQuery<PagedResponseDto<ProductWithStockDto>, ProblemDetails>({
    queryKey: stockQueryKey,
    queryFn: stockService.getAll,
  });

interface StockMutation {
  productId: string;
  amount: number;
  operation: 'increase' | 'adjust';
}

export const useManageStock = () => {
  const queryClient = useQueryClient();

  return useMutation<StockDto, ProblemDetails, StockMutation>({
    mutationFn: ({ productId, amount, operation }) =>
      operation === 'increase'
        ? stockService.increase(productId, amount)
        : stockService.adjust(productId, amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: stockQueryKey });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};
