import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { CustomerDto } from 'shared/models/api-models';

import { customersService } from '../services';
import type { CustomerListFilters } from '../services';
import { customersQueryKeys } from './query-keys';

export const useCustomers = (filters: CustomerListFilters = {}) =>
  useQuery<CustomerDto[], ProblemDetails>({
    queryKey: customersQueryKeys.list(filters),
    queryFn: () => customersService.getAll(filters),
  });
