import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { PagedResponseDto, ProductWithStockDto } from 'shared/models/api-models';

import { productsService } from '../services/products.service';

export const productsQueryKey = (searchText = '') => ['products', 'with-stock', searchText] as const;

export const useProducts = (searchText = '') =>
  useQuery<PagedResponseDto<ProductWithStockDto>, ProblemDetails>({
    queryKey: productsQueryKey(searchText),
    queryFn: () => productsService.getWithStock(searchText),
  });
