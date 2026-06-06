import { apiClient } from 'app/api';
import type { PagedResponseDto, ProductWithStockDto } from 'shared/models/api-models';

export const productsService = {
  getWithStock: (searchText = '') =>
    apiClient
      .get<PagedResponseDto<ProductWithStockDto>>('/Products/with-stock', {
        params: { page: 1, pageSize: 100, searchText: searchText || undefined },
      })
      .then((response) => response.data),
};
