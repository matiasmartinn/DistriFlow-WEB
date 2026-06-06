import { Page } from 'shared/layout';

import { CustomersPageContainer } from './container/customers-page-container';

export function CustomersPage() {
  return (
    <Page title="Clientes" description="Comercios de la distribuidora con contacto, dirección y precios.">
      <CustomersPageContainer />
    </Page>
  );
}
