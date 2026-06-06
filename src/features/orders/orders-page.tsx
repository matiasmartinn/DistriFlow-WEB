import { Page } from 'shared/layout';

import { OrdersPageContainer } from './container/orders-page-container';

export function OrdersPage() {
  return (
    <Page title="Pedidos" description="Borradores, pedidos confirmados y cancelados de la distribuidora.">
      <OrdersPageContainer />
    </Page>
  );
}
