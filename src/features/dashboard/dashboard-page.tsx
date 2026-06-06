import { Page } from 'shared/layout';
import { useAuthStore } from 'store/auth-store';

import { DashboardPageContainer } from './container/dashboard-page-container';

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const isSalesRep = user?.role === 'SalesRep';

  return (
    <Page
      title={isSalesRep ? 'Mi tablero' : 'Panel de control'}
      description={`Hola ${user?.name || 'equipo'}. Accedé a la operación diaria de ${user?.distributorName || 'tu distribuidora'}.`}
    >
      <DashboardPageContainer />
    </Page>
  );
}
