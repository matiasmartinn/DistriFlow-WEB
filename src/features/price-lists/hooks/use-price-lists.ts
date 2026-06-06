import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { PriceListDto } from 'shared/models/api-models';

import { priceListsService } from '../services/price-lists.service';

export const usePriceLists = (enabled = true) =>
  useQuery<PriceListDto[], ProblemDetails>({
    queryKey: ['price-lists'],
    queryFn: priceListsService.getAll,
    enabled,
  });
