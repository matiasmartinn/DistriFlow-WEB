import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { CustomerDto } from 'shared/models/api-models';

import { customersService } from '../services';
import { customersQueryKeys } from './query-keys';

export const useCustomers = () =>
  useQuery<CustomerDto[], ProblemDetails>({
    queryKey: customersQueryKeys.all,
    queryFn: customersService.getAll,
  });
