import { useState } from 'react';

import { getProblemMessage } from 'app/api';
import { usePriceLists } from 'features/price-lists/hooks/use-price-lists';
import { DataTable } from 'shared/components/data-table';
import type { DataTableColumn } from 'shared/components/data-table';
import { Modal } from 'shared/components/modal';
import { QueryState } from 'shared/components/query-state';
import { StatusBadge } from 'shared/components/status-badge';
import { PageCard } from 'shared/layout';
import type { CustomerDto, ResourceStatus, TaxCondition } from 'shared/models/api-models';
import { useAuthStore } from 'store/auth-store';

import { CustomerForm, CustomerPriceListForm } from '../components';
import { useCustomers, useDeactivateCustomer, useReactivateCustomer } from '../hooks';
import type { CustomerListFilters } from '../services';

type CustomerStatusFilter = '' | ResourceStatus;
type CustomerTaxConditionFilter = '' | TaxCondition;

const taxConditionLabel: Record<TaxCondition, string> = {
  FinalConsumer: 'Consumidor final',
  Monotributo: 'Monotributo',
  RegisteredResponsible: 'Responsable inscripto',
  Exempt: 'Exento',
};

export function CustomersPageContainer() {
  const isAdministrator = useAuthStore((state) => state.user?.role === 'Administrator');
  const [searchText, setSearchText] = useState('');
  const [status, setStatus] = useState<CustomerStatusFilter>('');
  const [taxCondition, setTaxCondition] = useState<CustomerTaxConditionFilter>('');
  const [zone, setZone] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerDto | null>(null);
  const [priceListCustomer, setPriceListCustomer] = useState<CustomerDto | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<CustomerDto | null>(null);
  const [deactivationReason, setDeactivationReason] = useState('');
  const [reactivateTarget, setReactivateTarget] = useState<CustomerDto | null>(null);

  const filters: CustomerListFilters = {
    includeInactive: true,
    status,
    taxCondition,
    zone,
  };
  const customers = useCustomers(filters);
  const priceLists = usePriceLists(isAdministrator);
  const deactivateCustomer = useDeactivateCustomer();
  const reactivateCustomer = useReactivateCustomer();

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredCustomers = (customers.data ?? []).filter((customer) => {
    if (!normalizedSearch) {
      return true;
    }

    return [
      customer.name,
      customer.email,
      customer.phone,
      customer.street ?? '',
      customer.zone ?? '',
      taxConditionLabel[customer.taxCondition],
    ].some((value) => value.toLowerCase().includes(normalizedSearch));
  });

  const priceListName = (customer: CustomerDto) => {
    if (!customer.priceListId) {
      return 'Precio base';
    }

    return (
      priceLists.data?.find((priceList) => priceList.seriesId === customer.priceListId)?.name ??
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
    setDeactivationReason('');
    setDeactivateTarget(customer);
  };

  const closeDeactivate = () => {
    deactivateCustomer.reset();
    setDeactivateTarget(null);
    setDeactivationReason('');
  };

  const confirmDeactivate = () => {
    const reason = deactivationReason.trim();

    if (!deactivateTarget || !reason) {
      return;
    }

    deactivateCustomer.mutate(
      { id: deactivateTarget.id, request: { reason } },
      { onSuccess: closeDeactivate },
    );
  };

  const openReactivate = (customer: CustomerDto) => {
    reactivateCustomer.reset();
    setReactivateTarget(customer);
  };

  const closeReactivate = () => {
    reactivateCustomer.reset();
    setReactivateTarget(null);
  };

  const confirmReactivate = () => {
    if (!reactivateTarget) {
      return;
    }

    reactivateCustomer.mutate(reactivateTarget.id, { onSuccess: closeReactivate });
  };

  const columns: DataTableColumn<CustomerDto>[] = [
    {
      header: 'Cliente',
      render: (customer) => (
        <span className="stacked-cell">
          <strong>{customer.name}</strong>
          <small>{customer.zone ? `Zona ${customer.zone}` : 'Sin zona'}</small>
        </span>
      ),
    },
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
    { header: 'Condición fiscal', render: (customer) => taxConditionLabel[customer.taxCondition] },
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
            {isAdministrator ? 'Editar cliente' : 'Editar contacto'}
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
          {isAdministrator && customer.status === 'Inactive' ? (
            <button
              className="button button-success button-small"
              type="button"
              onClick={() => openReactivate(customer)}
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
        title="Cartera de clientes"
        description="Contacto, datos comerciales, lista asignada y estado operativo."
        actions={
          <div className="card-toolbar">
            <input
              className="search-input"
              placeholder="Buscar por nombre, contacto o zona"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
            <input
              className="compact-input"
              placeholder="Zona"
              value={zone}
              onChange={(event) => setZone(event.target.value)}
            />
            <select
              className="compact-select"
              value={taxCondition}
              onChange={(event) =>
                setTaxCondition(event.target.value as CustomerTaxConditionFilter)
              }
            >
              <option value="">Todas las condiciones</option>
              {Object.entries(taxConditionLabel).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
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
          title={editingCustomer ? `Editar cliente · ${editingCustomer.name}` : 'Nuevo cliente'}
          description={
            editingCustomer
              ? 'Actualizá contacto, dirección y datos comerciales soportados por el backend.'
              : 'Registrá un comercio con sus datos de contacto y condición fiscal.'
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
            <label className="field">
              <span>Motivo</span>
              <input
                autoFocus
                value={deactivationReason}
                onChange={(event) => setDeactivationReason(event.target.value)}
              />
            </label>
            {deactivateCustomer.error ? (
              <div className="form-error">{getProblemMessage(deactivateCustomer.error)}</div>
            ) : null}
            <div className="form-actions">
              <button className="button button-secondary" type="button" onClick={closeDeactivate}>
                Cancelar
              </button>
              <button
                className="button button-danger"
                disabled={deactivateCustomer.isPending || !deactivationReason.trim()}
                type="button"
                onClick={confirmDeactivate}
              >
                {deactivateCustomer.isPending ? 'Guardando...' : 'Desactivar'}
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
      {reactivateTarget ? (
        <Modal
          title="Reactivar cliente"
          description={reactivateTarget.name}
          onClose={closeReactivate}
        >
          <div className="form-stack">
            <p className="modal-note">
              El cliente volverá a estar disponible para nuevos pedidos.
            </p>
            {reactivateCustomer.error ? (
              <div className="form-error">{getProblemMessage(reactivateCustomer.error)}</div>
            ) : null}
            <div className="form-actions">
              <button className="button button-secondary" type="button" onClick={closeReactivate}>
                Cancelar
              </button>
              <button
                className="button button-success"
                disabled={reactivateCustomer.isPending}
                type="button"
                onClick={confirmReactivate}
              >
                {reactivateCustomer.isPending ? 'Guardando...' : 'Reactivar'}
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
