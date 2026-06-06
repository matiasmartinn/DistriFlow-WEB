import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { CurrentUserDto, LoginResponseDto } from 'shared/models/api-models';

interface AuthState {
  accessToken: string | null;
  expiresAtUtc: string | null;
  user: CurrentUserDto | null;
  setLogin: (login: LoginResponseDto) => void;
  setUser: (user: CurrentUserDto) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      expiresAtUtc: null,
      user: null,
      setLogin: (login) =>
        set({
          accessToken: login.accessToken,
          expiresAtUtc: login.expiresAtUtc,
          user: {
            userId: login.userId,
            distributorId: login.distributorId,
            distributorName: '',
            role: login.role,
            email: '',
            name: '',
          },
        }),
      setUser: (user) => set({ user }),
      clearSession: () => set({ accessToken: null, expiresAtUtc: null, user: null }),
    }),
    {
      name: 'distriflow-session',
    },
  ),
);

export const hasActiveSession = (accessToken: string | null, expiresAtUtc: string | null) =>
  Boolean(accessToken && expiresAtUtc && Date.parse(expiresAtUtc) > Date.now());
