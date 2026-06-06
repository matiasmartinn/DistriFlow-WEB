import { useMutation } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { RegisterDistributorResponseDto } from 'shared/models/api-models';

import { authService } from '../services/auth.service';
import type { RegisterDistributorRequestDto } from '../services/auth.service';

export const useRegisterDistributor = () =>
  useMutation<RegisterDistributorResponseDto, ProblemDetails, RegisterDistributorRequestDto>({
    mutationFn: authService.registerDistributor,
  });
