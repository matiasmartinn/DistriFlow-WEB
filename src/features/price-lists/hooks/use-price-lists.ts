import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { PriceListDto } from 'shared/models/api-models';

import { priceListsService } from '../services';
import { priceListsQueryKeys } from './query-keys';

export const usePriceLists = (enabled = true) =>
  useQuery<PriceListDto[], ProblemDetails>({
    queryKey: priceListsQueryKeys.all,
    queryFn: priceListsService.getAll,
    enabled,
  });
