import { Page } from 'shared/layout';

import { PriceListsPageContainer } from './container/price-lists-page-container';

export function PriceListsPage() {
  return (
    <Page
      title="Listas de precios"
      description="Configuración administrativa de precios especiales por producto."
    >
      <PriceListsPageContainer />
    </Page>
  );
}
