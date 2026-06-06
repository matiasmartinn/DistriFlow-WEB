import { Page } from 'shared/layout';

import { CustomersPageContainer } from './container/customers-page-container';

export function CustomersPage() {
  return (
    <Page title="Clientes" description="Comercios del tenant con sus datos de contacto y lista de precios.">
      <CustomersPageContainer />
    </Page>
  );
}
