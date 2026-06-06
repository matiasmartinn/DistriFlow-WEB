import { Page } from 'shared/layout';

import { StockPageContainer } from './container/stock-page-container';

export function StockPage() {
  return (
    <Page title="Stock" description="Disponibilidad real por producto.">
      <StockPageContainer />
    </Page>
  );
}
