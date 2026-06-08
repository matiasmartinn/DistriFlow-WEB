import { Page } from 'shared/layout';

import { OrdersPageContainer } from './container/orders-page-container';

export function OrdersPage() {
  return (
    <Page
      title="Pedidos"
      description="Creá borradores, administrá sus líneas y controlá su estado operativo."
    >
      <OrdersPageContainer />
    </Page>
  );
}
