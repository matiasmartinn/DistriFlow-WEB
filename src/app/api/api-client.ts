import axios, { AxiosError } from 'axios';

import type { ProblemDetails } from './problem-details';
import { queryClient } from './query-client';
import { useAuthStore } from 'store/auth-store';

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5106/api';

export const apiClient = axios.create({ baseURL, timeout: 20_000 });

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ProblemDetails>) => {
    const failedToken = error.config?.headers.Authorization;
    const isCurrentSession = () =>
      failedToken === `Bearer ${useAuthStore.getState().accessToken}`;

    if (error.response?.status === 403 && isCurrentSession()) {
      if (error.config?.url === '/Auth/me') {
        useAuthStore.getState().clearSession();
        queryClient.clear();
      } else {
        // A forbidden operation alone does not mean the session was revoked.
        await apiClient.get('/Auth/me').catch(() => undefined);
      }
    }

    if (error.response?.status === 401 && isCurrentSession()) {
      useAuthStore.getState().clearSession();
      queryClient.clear();
    }

    const problem = error.response?.data;
    const status = error.response?.status;
    const fallback = status === 403
      ? { title: 'Acceso denegado', detail: 'Tu sesión no tiene permiso para realizar esta acción.' }
      : status === 401
        ? { title: 'Sesión no válida', detail: 'Ingresá nuevamente para continuar.' }
        : status && status >= 500
          ? { title: 'Servicio no disponible', detail: 'No pudimos completar la operación. Intentá nuevamente.' }
          : error.code === 'ECONNABORTED'
            ? { title: 'Tiempo de espera agotado', detail: 'La respuesta está demorando. Volvé a intentar la misma operación sin cambiar los datos.' }
            : { title: 'Error de conexión', detail: 'No pudimos comunicarnos con DistriFlow.' };

    return Promise.reject<ProblemDetails>({
      title: problem?.title ?? fallback.title,
      detail: problem?.detail ?? fallback.detail,
      status: problem?.status ?? error.response?.status,
      type: problem?.type,
      instance: problem?.instance,
      code: problem?.code ?? problem?.extensions?.code,
      traceId: problem?.traceId ?? problem?.extensions?.traceId,
      extensions: problem?.extensions,
    });
  },
);
