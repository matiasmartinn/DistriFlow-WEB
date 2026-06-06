import { useState } from 'react';

import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { Modal } from 'shared/components/modal';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { UserDto } from 'shared/models/api-models';

import { CreateUserForm } from '../components/create-user-form';
import { useUsers } from '../hooks/use-users';

const columns: DataTableColumn<UserDto>[] = [
  { header: 'Nombre', render: (user) => <strong>{user.name}</strong> },
  { header: 'Email', render: (user) => user.email },
  { header: 'Rol', render: (user) => <StatusBadge status={user.role} /> },
  { header: 'Estado', render: (user) => <StatusBadge status={user.status} /> },
];

export function UsersPageContainer() {
  const users = useUsers();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <>
      <PageCard
        title="Equipo"
        description="Usuarios activos e inactivos de la distribuidora."
        actions={
          <button className="button button-primary" type="button" onClick={() => setIsCreateOpen(true)}>
            Crear usuario
          </button>
        }
      >
        <QueryState
          error={users.error}
          isEmpty={!users.data?.items.length}
          isLoading={users.isLoading}
          emptyTitle="No hay usuarios para mostrar"
          emptyDescription="Creá un usuario administrador o preventista."
        >
          <DataTable columns={columns} data={users.data?.items ?? []} getRowKey={(item) => item.id} />
        </QueryState>
      </PageCard>
      {isCreateOpen ? (
        <Modal
          title="Nuevo usuario"
          description="Creá las credenciales de acceso para el nuevo colaborador."
          onClose={() => setIsCreateOpen(false)}
        >
          <CreateUserForm onCancel={() => setIsCreateOpen(false)} onSuccess={() => setIsCreateOpen(false)} />
        </Modal>
      ) : null}
    </>
  );
}
