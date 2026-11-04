import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { CurrentUserDto } from 'shared/models/api-models';
import { useAuthStore } from 'store/auth-store';

import { authService } from '../services/auth.service';
import type { ProfileFormValues } from '../schema/profile.schema';

export const useUpdateCurrentName = () => {
  const queryClient = useQueryClient();

  return useMutation<CurrentUserDto, ProblemDetails, ProfileFormValues, string | null>({
    mutationFn: authService.updateCurrentName,
    onMutate: () => useAuthStore.getState().accessToken,
    onSuccess: async (user, _request, token) => {
      if (!token || token !== useAuthStore.getState().accessToken) return;
      await queryClient.cancelQueries({ queryKey: ['auth', 'current-user'] });
      if (!token || token !== useAuthStore.getState().accessToken) return;
      queryClient.setQueryData(['auth', 'current-user'], user);
      useAuthStore.getState().setUser(user);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        queryClient.invalidateQueries({ queryKey: ['orders'] }),
      ]);
    },
  });
};
