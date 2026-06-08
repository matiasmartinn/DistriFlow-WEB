import { Page } from 'shared/layout';

import { UsersPageContainer } from './container/users-page-container';

export function UsersPage() {
  return (
    <Page
      title="Usuarios"
      description="Gestión administrativa de accesos, roles y estado del equipo."
    >
      <UsersPageContainer />
    </Page>
  );
}
