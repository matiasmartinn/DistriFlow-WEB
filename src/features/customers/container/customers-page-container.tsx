import { useState } from 'react';

import { getProblemMessage } from 'app/api';
import { usePriceLists } from 'features/price-lists/hooks/use-price-lists';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { Modal } from 'shared/components/modal';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { CustomerDto } from 'shared/models/api-models';
import { useAuthStore } from 'store/auth-store';

import { CustomerForm, CustomerPriceListForm } from '../components';
import { useCustomers, useDeactivateCustomer } from '../hooks';

type CustomerStatusFilter = '' | 'Active' | 'Inactive';

export function CustomersPageContainer() {
  const isAdministrator = useAuthStore((state) => state.user?.role === 'Administrator');
  const customers = useCustomers();
  const priceLists = usePriceLists(isAdministrator);
  const deactivateCustomer = useDeactivateCustomer();
  const [searchText, setSearchText] = useState('');
  const [status, setStatus] = useState<CustomerStatusFilter>('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerDto | null>(null);
  const [priceListCustomer, setPriceListCustomer] = useState<CustomerDto | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<CustomerDto | null>(null);

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredCustomers = (customers.data ?? []).filter((customer) => {
    const matchesStatus = !status || customer.status === status;
    const matchesSearch =
      !normalizedSearch ||
      [customer.name, customer.email, customer.phone, customer.street ?? ''].some((value) =>
        value.toLowerCase().includes(normalizedSearch),
      );

    return matchesStatus && matchesSearch;
  });

  const priceListName = (customer: CustomerDto) => {
    if (!customer.priceListId) {
      return 'Precio base';
    }

    return (
      priceLists.data?.find((priceList) => priceList.id === customer.priceListId)?.name ??
      'Lista asignada'
    );
  };

  const openCreate = () => {
    setEditingCustomer(null);
    setIsFormOpen(true);
  };

  const openEdit = (customer: CustomerDto) => {
    setEditingCustomer(customer);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setEditingCustomer(null);
    setIsFormOpen(false);
  };

  const openDeactivate = (customer: CustomerDto) => {
    deactivateCustomer.reset();
    setDeactivateTarget(customer);
  };

  const closeDeactivate = () => {
    deactivateCustomer.reset();
    setDeactivateTarget(null);
  };

  const confirmDeactivate = () => {
    if (!deactivateTarget) {
      return;
    }

    deactivateCustomer.mutate(deactivateTarget.id, { onSuccess: closeDeactivate });
  };

  const columns: DataTableColumn<CustomerDto>[] = [
    { header: 'Cliente', render: (customer) => <strong>{customer.name}</strong> },
    {
      header: 'Contacto',
      render: (customer) => (
        <span className="stacked-cell">
          <span>{customer.email}</span>
          <small>{customer.phone}</small>
        </span>
      ),
    },
    {
      header: 'Dirección',
      render: (customer) =>
        customer.street ? (
          <span className="stacked-cell">
            <span>{customer.street}</span>
            <small>
              {customer.cityId ? `Ciudad #${customer.cityId}` : ''}
              {customer.zipCode ? ` · CP ${customer.zipCode}` : ''}
            </small>
          </span>
        ) : (
          'Sin dirección'
        ),
    },
    { header: 'Lista de precios', render: priceListName },
    { header: 'Estado', render: (customer) => <StatusBadge status={customer.status} /> },
    {
      header: 'Acciones',
      render: (customer) => (
        <div className="row-actions">
          <button
            className="button button-secondary button-small"
            type="button"
            onClick={() => openEdit(customer)}
          >
            Editar contacto
          </button>
          {isAdministrator ? (
            <button
              className="button button-secondary button-small"
              type="button"
              onClick={() => setPriceListCustomer(customer)}
            >
              Lista de precios
            </button>
          ) : null}
          {isAdministrator && customer.status === 'Active' ? (
            <button
              className="button button-danger button-small"
              type="button"
              onClick={() => openDeactivate(customer)}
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
        title="Cartera de clientes"
        description="Contacto, lista asignada y estado operativo."
        actions={
          <div className="card-toolbar">
            <input
              className="search-input"
              placeholder="Buscar por nombre o contacto"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
            <select
              className="compact-select"
              value={status}
              onChange={(event) => setStatus(event.target.value as CustomerStatusFilter)}
            >
              <option value="">Todos los estados</option>
              <option value="Active">Activos</option>
              <option value="Inactive">Inactivos</option>
            </select>
            <button className="button button-primary" type="button" onClick={openCreate}>
              Crear cliente
            </button>
          </div>
        }
      >
        <QueryState
          error={customers.error}
          isEmpty={!filteredCustomers.length}
          isLoading={customers.isLoading}
          emptyTitle="No hay clientes para mostrar"
          emptyDescription="Creá un cliente o modificá los filtros aplicados."
        >
          <DataTable columns={columns} data={filteredCustomers} getRowKey={(item) => item.id} />
        </QueryState>
      </PageCard>
      {isFormOpen ? (
        <Modal
          title={editingCustomer ? `Editar contacto · ${editingCustomer.name}` : 'Nuevo cliente'}
          description={
            editingCustomer
              ? 'Actualizá contacto y dirección con los campos soportados por el backend.'
              : 'Registrá un comercio con sus datos de contacto.'
          }
          onClose={closeForm}
        >
          <CustomerForm
            canAssignPriceList={isAdministrator}
            customer={editingCustomer ?? undefined}
            isPriceListsLoading={priceLists.isLoading}
            priceLists={priceLists.data ?? []}
            priceListsError={priceLists.error}
            onCancel={closeForm}
            onSuccess={closeForm}
          />
        </Modal>
      ) : null}
      {priceListCustomer ? (
        <Modal
          title="Asignar lista de precios"
          description={priceListCustomer.name}
          onClose={() => setPriceListCustomer(null)}
        >
          <CustomerPriceListForm
            customer={priceListCustomer}
            isPriceListsLoading={priceLists.isLoading}
            priceLists={priceLists.data ?? []}
            priceListsError={priceLists.error}
            onCancel={() => setPriceListCustomer(null)}
            onSuccess={() => setPriceListCustomer(null)}
          />
        </Modal>
      ) : null}
      {deactivateTarget ? (
        <Modal
          title="Desactivar cliente"
          description={deactivateTarget.name}
          onClose={closeDeactivate}
        >
          <div className="form-stack">
            <p className="modal-note">
              El cliente quedará inactivo y no podrá usarse para iniciar nuevos pedidos.
            </p>
            {deactivateCustomer.error ? (
              <div className="form-error">{getProblemMessage(deactivateCustomer.error)}</div>
            ) : null}
            <div className="form-actions">
              <button className="button button-secondary" type="button" onClick={closeDeactivate}>
                Cancelar
              </button>
              <button
                className="button button-danger"
                disabled={deactivateCustomer.isPending}
                type="button"
                onClick={confirmDeactivate}
              >
                {deactivateCustomer.isPending ? 'Guardando...' : 'Desactivar'}
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
