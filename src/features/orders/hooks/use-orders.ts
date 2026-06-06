import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { OrderListItemDto, PagedResponseDto } from 'shared/models/api-models';

import { ordersService } from '../services/orders.service';

export const useOrders = (status = '') =>
  useQuery<PagedResponseDto<OrderListItemDto>, ProblemDetails>({
    queryKey: ['orders', status],
    queryFn: () => ordersService.getPaged(status),
  });
