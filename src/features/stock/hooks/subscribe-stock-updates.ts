import type { HubConnection } from '@microsoft/signalr';
import type { QueryClient } from '@tanstack/react-query';

export function subscribeStockUpdates(connection: HubConnection, queryClient: QueryClient) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const receive = () => {
    timer ??= setTimeout(() => {
      timer = undefined;
      void queryClient.invalidateQueries({ queryKey: ['stock'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
    }, 100);
  };
  connection.on('StockChanged', receive);
  return () => {
    clearTimeout(timer);
    connection.off('StockChanged', receive);
  };
}
