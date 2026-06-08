import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { PriceListDto } from 'shared/models/api-models';

import { priceListsService } from '../services';
import { priceListsQueryKeys } from './query-keys';

export const usePriceList = (id: string | null) =>
  useQuery<PriceListDto, ProblemDetails>({
    queryKey: priceListsQueryKeys.detail(id ?? ''),
    queryFn: () => priceListsService.getById(id ?? ''),
    enabled: Boolean(id),
  });
