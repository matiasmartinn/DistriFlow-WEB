import { Page } from 'shared/layout';

import { UsersPageContainer } from './container/users-page-container';

export function UsersPage() {
  return (
    <Page title="Usuarios" description="Gestión de administradores y preventistas de la distribuidora.">
      <UsersPageContainer />
    </Page>
  );
}
