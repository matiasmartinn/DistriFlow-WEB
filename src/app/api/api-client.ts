import axios, { AxiosError } from 'axios';

import type { ProblemDetails } from './problem-details';
import { queryClient } from './query-client';
import { useAuthStore } from 'store/auth-store';

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5106/api';

export const apiClient = axios.create({ baseURL });

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ProblemDetails>) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().clearSession();
      queryClient.clear();
    }

    const problem = error.response?.data;

    return Promise.reject<ProblemDetails>({
      title: problem?.title ?? 'Error de conexión',
      detail: problem?.detail ?? 'No pudimos comunicarnos con DistriFlow.',
      status: problem?.status ?? error.response?.status,
      type: problem?.type,
      instance: problem?.instance,
      code: problem?.code ?? problem?.extensions?.code,
      traceId: problem?.traceId ?? problem?.extensions?.traceId,
      extensions: problem?.extensions,
    });
  },
);
