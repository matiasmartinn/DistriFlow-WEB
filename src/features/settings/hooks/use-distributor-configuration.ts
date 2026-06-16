import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { DistributorConfigurationDto } from 'shared/models/api-models';

import { settingsService } from '../services';
import { settingsQueryKeys } from './query-keys';

export const useDistributorConfiguration = () =>
  useQuery<DistributorConfigurationDto, ProblemDetails>({
    queryKey: settingsQueryKeys.distributorConfiguration(),
    queryFn: settingsService.getCurrentDistributorConfiguration,
  });
