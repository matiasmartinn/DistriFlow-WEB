import { Page } from 'shared/layout';
import { useAuthStore } from 'store/auth-store';

import { OrdersPageContainer } from './container/orders-page-container';

export function OrdersPage() {
  const isAdministrator = useAuthStore((state) => state.user?.role === 'Administrator');
  return (
    <Page
      title={isAdministrator ? 'Pedidos de la distribuidora' : 'Mis pedidos'}
      description={isAdministrator
        ? 'Consultá y administrá los pedidos de todos los responsables de tu distribuidora.'
        : 'Consultá y administrá los pedidos que creaste con tu usuario.'}
    >
      <OrdersPageContainer />
    </Page>
  );
}
