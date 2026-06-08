import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { OrderListItemDto, PagedResponseDto } from 'shared/models/api-models';

import { ordersService } from '../services';
import type { OrderListFilters } from '../services';
import { ordersQueryKeys } from './query-keys';

export const useOrders = (filters: OrderListFilters) =>
  useQuery<PagedResponseDto<OrderListItemDto>, ProblemDetails>({
    queryKey: ordersQueryKeys.list(filters),
    queryFn: () => ordersService.getPaged(filters),
  });
