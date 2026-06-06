import type { ProductListFilters } from '../services';

export const productsQueryKeys = {
  all: ['products'] as const,
  withStock: (filters: ProductListFilters) => ['products', 'with-stock', filters] as const,
};
