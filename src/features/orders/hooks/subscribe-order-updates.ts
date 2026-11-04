import type { HubConnection } from '@microsoft/signalr';
import type { QueryClient } from '@tanstack/react-query';

import type { OrderChangedEvent } from 'app/realtime/realtime-events';

import { ordersQueryKeys } from './query-keys';

export function subscribeOrderUpdates(connection: HubConnection, queryClient: QueryClient) {
  const pendingIds = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const receive = (event: OrderChangedEvent) => {
    pendingIds.add(event.orderId);
    timer ??= setTimeout(() => {
      timer = undefined;
      void queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      void queryClient.invalidateQueries({ queryKey: ['orders', 'dashboard'] });
      for (const id of pendingIds) {
        void queryClient.invalidateQueries({ queryKey: ordersQueryKeys.detail(id) });
      }
      pendingIds.clear();
    }, 100);
  };
  connection.on('OrderChanged', receive);
  return () => {
    clearTimeout(timer);
    connection.off('OrderChanged', receive);
  };
}
