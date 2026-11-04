import { useState } from 'react';

import { getProblemMessage } from 'app/api';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { Pagination } from 'shared/components/pagination';
import { Modal } from 'shared/components/modal';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { UserDto } from 'shared/models/api-models';

import { ChangeUserRoleForm, CreateUserForm } from '../components';
import { useDeactivateUser, useReactivateUser, useUsers } from '../hooks';
import type { UserListFilters } from '../services';

export function UsersPageContainer() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchText, setSearchText] = useState('');
  const [role, setRole] = useState<UserListFilters['role']>('');
  const [status, setStatus] = useState<UserListFilters['status']>('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [roleTarget, setRoleTarget] = useState<UserDto | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<UserDto | null>(null);
  const [deactivationReason, setDeactivationReason] = useState('');
  const [reactivateTarget, setReactivateTarget] = useState<UserDto | null>(null);
  const users = useUsers({ searchText, role, status, page, pageSize });
  const deactivateUser = useDeactivateUser();
  const reactivateUser = useReactivateUser();

  const openDeactivate = (user: UserDto) => {
    deactivateUser.reset();
    setDeactivationReason('');
    setDeactivateTarget(user);
  };

  const closeDeactivate = () => {
    deactivateUser.reset();
    setDeactivateTarget(null);
    setDeactivationReason('');
  };

  const confirmDeactivate = () => {
    const reason = deactivationReason.trim();

    if (!deactivateTarget || !reason) {
      return;
    }

    deactivateUser.mutate(
      { id: deactivateTarget.id, request: { reason } },
      { onSuccess: closeDeactivate },
    );
  };

  const openReactivate = (user: UserDto) => {
    reactivateUser.reset();
    setReactivateTarget(user);
  };

  const closeReactivate = () => {
    reactivateUser.reset();
    setReactivateTarget(null);
  };

  const confirmReactivate = () => {
    if (!reactivateTarget) {
      return;
    }

    reactivateUser.mutate(reactivateTarget.id, { onSuccess: closeReactivate });
  };

  const clearFilters = () => {
    setPage(1);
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
          {user.status === 'Inactive' ? (
            <button
              className="button button-success button-small"
              type="button"
              onClick={() => openReactivate(user)}
            >
              Reactivar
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
              onChange={(event) => { setSearchText(event.target.value); setPage(1); }}
            />
            <select
              className="compact-select"
              value={role}
              onChange={(event) => { setRole(event.target.value as UserListFilters['role']); setPage(1); }}
            >
              <option value="">Todos los roles</option>
              <option value="Administrator">Administradores</option>
              <option value="SalesRep">Preventistas</option>
            </select>
            <select
              className="compact-select"
              value={status}
              onChange={(event) => { setStatus(event.target.value as UserListFilters['status']); setPage(1); }}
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
        <Pagination page={page} pageSize={pageSize} totalCount={users.data?.totalCount}
          totalPages={users.data?.totalPages} isLoading={users.isFetching}
          onPageChange={setPage} onPageSizeChange={(size) => { setPageSize(size); setPage(1); }} />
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
              El usuario quedará inactivo y no podrá iniciar sesión hasta que sea reactivado.
            </p>
            <label className="field">
              <span>Motivo</span>
              <input
                autoFocus
                value={deactivationReason}
                onChange={(event) => setDeactivationReason(event.target.value)}
              />
            </label>
            {deactivateUser.error ? (
              <div className="form-error">{getProblemMessage(deactivateUser.error)}</div>
            ) : null}
            <div className="form-actions">
              <button className="button button-secondary" type="button" onClick={closeDeactivate}>
                Cancelar
              </button>
              <button
                className="button button-danger"
                disabled={deactivateUser.isPending || !deactivationReason.trim()}
                type="button"
                onClick={confirmDeactivate}
              >
                {deactivateUser.isPending ? 'Desactivando...' : 'Desactivar usuario'}
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
      {reactivateTarget ? (
        <Modal
          title="Reactivar usuario"
          description={`${reactivateTarget.name} - ${reactivateTarget.email}`}
          onClose={closeReactivate}
        >
          <div className="form-stack">
            <p className="modal-note">
              El usuario volvera a estar activo y podra operar segun su rol actual.
            </p>
            {reactivateUser.error ? (
              <div className="form-error">{getProblemMessage(reactivateUser.error)}</div>
            ) : null}
            <div className="form-actions">
              <button className="button button-secondary" type="button" onClick={closeReactivate}>
                Cancelar
              </button>
              <button
                className="button button-success"
                disabled={reactivateUser.isPending}
                type="button"
                onClick={confirmReactivate}
              >
                {reactivateUser.isPending ? 'Reactivando...' : 'Reactivar usuario'}
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
