import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import type { PropsWithChildren } from 'react';

import { hasActiveSession, useAuthStore } from 'store/auth-store';

import { startOperationalRealtime } from './realtime-client';

export function RealtimeProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.accessToken);
  const expiresAt = useAuthStore((state) => state.expiresAtUtc);

  useEffect(() => {
    if (!token || !hasActiveSession(token, expiresAt)) return;
    const stop = startOperationalRealtime(queryClient, token);
    const expiryTimer = setTimeout(stop, Math.min(Date.parse(expiresAt!) - Date.now(), 2_147_483_647));
    return () => {
      clearTimeout(expiryTimer);
      stop();
    };
  }, [token, expiresAt, queryClient]);

  return children;
}
