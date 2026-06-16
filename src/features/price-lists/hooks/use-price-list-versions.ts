import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { PriceListDto } from 'shared/models/api-models';

import { priceListsService } from '../services';
import { priceListsQueryKeys } from './query-keys';

export const usePriceListVersions = (id: string | null) =>
  useQuery<PriceListDto[], ProblemDetails>({
    queryKey: priceListsQueryKeys.versions(id ?? ''),
    queryFn: () => priceListsService.getVersions(id ?? ''),
    enabled: Boolean(id),
  });
