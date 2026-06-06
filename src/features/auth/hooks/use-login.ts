import { useMutation } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { LoginResponseDto } from 'shared/models/api-models';

import { authService } from '../services/auth.service';
import type { LoginRequestDto } from '../services/auth.service';

export const useLogin = () =>
  useMutation<LoginResponseDto, ProblemDetails, LoginRequestDto>({
    mutationFn: authService.login,
  });
