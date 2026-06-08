import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { OrderDetailDto } from 'shared/models/api-models';

import { ordersService } from '../services';
import { ordersQueryKeys } from './query-keys';

export const useOrder = (id: string | null) =>
  useQuery<OrderDetailDto, ProblemDetails>({
    queryKey: ordersQueryKeys.detail(id ?? ''),
    queryFn: () => ordersService.getById(id ?? ''),
    enabled: Boolean(id),
  });
