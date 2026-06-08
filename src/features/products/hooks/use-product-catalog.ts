import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { ProductDto } from 'shared/models/api-models';

import { productsService } from '../services';
import { productsQueryKeys } from './query-keys';

export const useProductCatalog = (enabled = true) =>
  useQuery<ProductDto[], ProblemDetails>({
    queryKey: productsQueryKeys.catalog,
    queryFn: productsService.getAll,
    enabled,
  });
