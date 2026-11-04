import { useMutation } from '@tanstack/react-query';

import { queryClient } from 'app/api';
import type { ProblemDetails } from 'app/api';
import type { DistributorConfigurationDto } from 'shared/models/api-models';

import { settingsService } from '../services';
import type { UpdateDistributorConfigurationRequestDto } from '../services';
import { settingsQueryKeys } from './query-keys';

export const useUpdateDistributorConfiguration = () =>
  useMutation<
    DistributorConfigurationDto,
    ProblemDetails,
    UpdateDistributorConfigurationRequestDto
  >({
    mutationFn: settingsService.updateDistributorConfiguration,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
      void queryClient.invalidateQueries({
        queryKey: settingsQueryKeys.distributorConfiguration(),
      });
    },
  });
