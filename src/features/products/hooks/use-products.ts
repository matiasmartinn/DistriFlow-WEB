import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { PagedResponseDto, ProductWithStockDto } from 'shared/models/api-models';

import { productsService } from '../services';
import type { ProductListFilters } from '../services';
import { productsQueryKeys } from './query-keys';

export const useProducts = (filters: ProductListFilters) =>
  useQuery<PagedResponseDto<ProductWithStockDto>, ProblemDetails>({
    queryKey: productsQueryKeys.withStock(filters),
    queryFn: () => productsService.getWithStock(filters),
  });
