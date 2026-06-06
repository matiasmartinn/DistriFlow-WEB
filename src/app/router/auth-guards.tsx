import type { PropsWithChildren } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

import { PATHS } from './paths';
import { hasActiveSession, useAuthStore } from 'store/auth-store';

export function PublicOnlyGuard() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const expiresAtUtc = useAuthStore((state) => state.expiresAtUtc);

  return hasActiveSession(accessToken, expiresAtUtc) ? (
    <Navigate to={PATHS.app.dashboard} replace />
  ) : (
    <Outlet />
  );
}

export function AuthenticatedGuard() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const expiresAtUtc = useAuthStore((state) => state.expiresAtUtc);

  return hasActiveSession(accessToken, expiresAtUtc) ? (
    <Outlet />
  ) : (
    <Navigate to={PATHS.public.login} replace />
  );
}

export function AdministratorGuard({ children }: PropsWithChildren) {
  const role = useAuthStore((state) => state.user?.role);

  return role === 'Administrator' ? children : <Navigate to={PATHS.app.dashboard} replace />;
}
