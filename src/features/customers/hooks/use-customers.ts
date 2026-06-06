import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { CustomerDto } from 'shared/models/api-models';

import { customersService } from '../services/customers.service';

export const useCustomers = () =>
  useQuery<CustomerDto[], ProblemDetails>({
    queryKey: ['customers'],
    queryFn: customersService.getAll,
  });
