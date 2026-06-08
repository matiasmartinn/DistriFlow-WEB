import { useState } from 'react';

import { getProblemMessage } from 'app/api';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { Modal } from 'shared/components/modal';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { UserDto } from 'shared/models/api-models';

import { ChangeUserRoleForm, CreateUserForm } from '../components';
import { useDeactivateUser, useUsers } from '../hooks';
import type { UserListFilters } from '../services';

export function UsersPageContainer() {
  const [searchText, setSearchText] = useState('');
  const [role, setRole] = useState<UserListFilters['role']>('');
  const [status, setStatus] = useState<UserListFilters['status']>('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [roleTarget, setRoleTarget] = useState<UserDto | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<UserDto | null>(null);
  const users = useUsers({ searchText, role, status });
  const deactivateUser = useDeactivateUser();

  const openDeactivate = (user: UserDto) => {
    deactivateUser.reset();
    setDeactivateTarget(user);
  };

  const closeDeactivate = () => {
    deactivateUser.reset();
    setDeactivateTarget(null);
  };

  const confirmDeactivate = () => {
    if (!deactivateTarget) {
      return;
    }

    deactivateUser.mutate(deactivateTarget.id, { onSuccess: closeDeactivate });
  };

  const clearFilters = () => {
    setSearchText('');
    setRole('');
    setStatus('');
  };

  const columns: DataTableColumn<UserDto>[] = [
    { header: 'Nombre', render: (user) => <strong>{user.name}</strong> },
    { header: 'Email', render: (user) => user.email },
    { header: 'Rol', render: (user) => <StatusBadge status={user.role} /> },
    { header: 'Estado', render: (user) => <StatusBadge status={user.status} /> },
    {
      header: 'Acciones',
      render: (user) => (
        <div className="row-actions">
          <button
            className="button button-secondary button-small"
            type="button"
            onClick={() => setRoleTarget(user)}
          >
            Cambiar rol
          </button>
          {user.status === 'Active' ? (
            <button
              className="button button-danger button-small"
              type="button"
              onClick={() => openDeactivate(user)}
            >
              Desactivar
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageCard
        title="Equipo"
        description="Administradores y preventistas de la distribuidora."
        actions={
          <div className="card-toolbar">
            <input
              className="search-input"
              placeholder="Buscar por nombre o email"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
            <select
              className="compact-select"
              value={role}
              onChange={(event) => setRole(event.target.value as UserListFilters['role'])}
            >
              <option value="">Todos los roles</option>
              <option value="Administrator">Administradores</option>
              <option value="SalesRep">Preventistas</option>
            </select>
            <select
              className="compact-select"
              value={status}
              onChange={(event) => setStatus(event.target.value as UserListFilters['status'])}
            >
              <option value="">Todos los estados</option>
              <option value="Active">Activos</option>
              <option value="Inactive">Inactivos</option>
            </select>
            <button className="button button-secondary" type="button" onClick={clearFilters}>
              Limpiar
            </button>
            <button className="button button-primary" type="button" onClick={() => setIsCreateOpen(true)}>
              Crear usuario
            </button>
          </div>
        }
      >
        <QueryState
          error={users.error}
          isEmpty={!users.data?.items.length}
          isLoading={users.isLoading}
          emptyTitle="No hay usuarios para mostrar"
          emptyDescription="Creá un usuario o modificá los filtros aplicados."
        >
          <DataTable columns={columns} data={users.data?.items ?? []} getRowKey={(item) => item.id} />
        </QueryState>
      </PageCard>
      {isCreateOpen ? (
        <Modal
          title="Nuevo usuario"
          description="Creá las credenciales de acceso para un administrador o preventista."
          onClose={() => setIsCreateOpen(false)}
        >
          <CreateUserForm
            onCancel={() => setIsCreateOpen(false)}
            onSuccess={() => setIsCreateOpen(false)}
          />
        </Modal>
      ) : null}
      {roleTarget ? (
        <Modal
          title="Cambiar rol"
          description={`${roleTarget.name} · ${roleTarget.email}`}
          onClose={() => setRoleTarget(null)}
        >
          <ChangeUserRoleForm
            user={roleTarget}
            onCancel={() => setRoleTarget(null)}
            onSuccess={() => setRoleTarget(null)}
          />
        </Modal>
      ) : null}
      {deactivateTarget ? (
        <Modal
          title="Desactivar usuario"
          description={`${deactivateTarget.name} · ${deactivateTarget.email}`}
          onClose={closeDeactivate}
        >
          <div className="form-stack">
            <p className="modal-note">
              El usuario quedará inactivo. Esta acción no puede revertirse desde la aplicación.
            </p>
            {deactivateUser.error ? (
              <div className="form-error">{getProblemMessage(deactivateUser.error)}</div>
            ) : null}
            <div className="form-actions">
              <button className="button button-secondary" type="button" onClick={closeDeactivate}>
                Cancelar
              </button>
              <button
                className="button button-danger"
                disabled={deactivateUser.isPending}
                type="button"
                onClick={confirmDeactivate}
              >
                {deactivateUser.isPending ? 'Desactivando...' : 'Desactivar usuario'}
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
