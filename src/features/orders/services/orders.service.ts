import { apiClient } from 'app/api';
import type { OrderListItemDto, PagedResponseDto } from 'shared/models/api-models';

export const ordersService = {
  getPaged: (status = '') =>
    apiClient
      .get<PagedResponseDto<OrderListItemDto>>('/Orders', {
        params: { page: 1, pageSize: 100, status: status || undefined },
      })
      .then((response) => response.data),
};
