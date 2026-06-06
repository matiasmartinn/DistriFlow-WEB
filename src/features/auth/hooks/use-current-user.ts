import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { CurrentUserDto } from 'shared/models/api-models';

import { authService } from '../services/auth.service';

export const useCurrentUser = () =>
  useQuery<CurrentUserDto, ProblemDetails>({
    queryKey: ['auth', 'current-user'],
    queryFn: authService.getCurrent,
  });
