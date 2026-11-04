import { useAuthStore } from 'store/auth-store';

import type { ProblemDetails } from './problem-details';

// Preserve unresolved operations across modal closure and reload within this tab.
export async function idempotentRequest<T>(
  operation: string,
  request: unknown,
  send: (config: { headers: { 'Idempotency-Key': string } }) => Promise<T>,
): Promise<T> {
  const user = useAuthStore.getState().user;
  const storageKey = JSON.stringify([
    'distriflow-operation', user?.distributorId, user?.userId, operation, request,
  ]);
  const key = sessionStorage.getItem(storageKey) ?? crypto.randomUUID();
  sessionStorage.setItem(storageKey, key);

  try {
    const result = await send({ headers: { 'Idempotency-Key': key } });
    sessionStorage.removeItem(storageKey);
    return result;
  } catch (error) {
    const { status, code } = error as ProblemDetails;
    // Network failures, timeouts and server errors have an uncertain outcome.
    if (status && status >= 400 && status < 500 && status !== 408 && code !== 'idempotency.key_conflict') {
      sessionStorage.removeItem(storageKey);
    }
    throw error;
  }
}
