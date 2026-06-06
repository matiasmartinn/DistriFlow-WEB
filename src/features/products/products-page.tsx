import { Page } from 'shared/layout';
import { useAuthStore } from 'store/auth-store';

import { ProductsPageContainer } from './container/products-page-container';

export function ProductsPage() {
  const isAdministrator = useAuthStore((state) => state.user?.role === 'Administrator');

  return (
    <Page
      title="Productos"
      description={
        isAdministrator
          ? 'Consultá el catálogo y su disponibilidad actual.'
          : 'Consultá el catálogo activo y el stock disponible.'
      }
    >
      <ProductsPageContainer />
    </Page>
  );
}
