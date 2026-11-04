import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import type { QueryClient } from '@tanstack/react-query';

import { apiClient } from 'app/api';
import { subscribeOrderUpdates } from 'features/orders/hooks/subscribe-order-updates';
import { subscribeStockUpdates } from 'features/stock/hooks/subscribe-stock-updates';

export function startOperationalRealtime(queryClient: QueryClient, token: string) {
  const baseUrl = apiClient.defaults.baseURL ?? '/api';
  const connection = new HubConnectionBuilder()
    .withUrl(`${baseUrl.replace(/\/$/, '')}/hubs/operations`, { accessTokenFactory: () => token })
    .configureLogging(LogLevel.None)
    .withAutomaticReconnect({ nextRetryDelayInMilliseconds: () => 5_000 })
    .build();
  let disposed = false;
  let starting = false;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  const unsubscribeOrders = subscribeOrderUpdates(connection, queryClient);
  const unsubscribeStock = subscribeStockUpdates(connection, queryClient);

  const resync = () => {
    if (disposed) return;
    void queryClient.invalidateQueries({ queryKey: ['orders'] });
    void queryClient.invalidateQueries({ queryKey: ['stock'] });
    void queryClient.invalidateQueries({ queryKey: ['products'] });
    // HTTP retains authority over whether this session is still enabled.
    void apiClient.get('/Auth/me').catch(() => undefined);
  };
  connection.onreconnected(resync);
  const scheduleRetry = () => {
    if (disposed || retryTimer !== undefined) return;
    retryTimer = setTimeout(() => {
      retryTimer = undefined;
      void start();
    }, 5_000);
  };
  const start = async () => {
    if (disposed || starting) return;
    starting = true;
    try {
      await connection.start();
      resync();
    } catch {
      if (!disposed) {
        await apiClient.get('/Auth/me').catch(() => undefined);
        scheduleRetry();
      }
    } finally {
      starting = false;
    }
  };
  connection.onclose(scheduleRetry);
  void start();

  return () => {
    disposed = true;
    clearTimeout(retryTimer);
    unsubscribeOrders();
    unsubscribeStock();
    void connection.stop().catch(() => undefined);
  };
}
