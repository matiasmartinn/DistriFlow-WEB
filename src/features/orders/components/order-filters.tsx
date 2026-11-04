import type { CustomerDto, UserDto } from 'shared/models/api-models';

import type { OrderListFilters } from '../services';

interface OrderFiltersProps {
  customers: CustomerDto[];
  filters: OrderListFilters;
  isAdministrator: boolean;
  isCustomersDisabled: boolean;
  isUsersDisabled: boolean;
  users: UserDto[];
  onChange: (filters: OrderListFilters) => void;
  onClear: () => void;
}

export function OrderFilters({
  customers,
  filters,
  isAdministrator,
  isCustomersDisabled,
  isUsersDisabled,
  users,
  onChange,
  onClear,
}: OrderFiltersProps) {
  const updateFilter = <K extends keyof OrderListFilters>(
    key: K,
    value: OrderListFilters[K],
  ) => onChange({ ...filters, [key]: value });

  return (
    <div className="filters-toolbar">
      <select
        aria-label="Filtrar por estado"
        className="compact-select"
        value={filters.status ?? ''}
        onChange={(event) =>
          updateFilter('status', event.target.value as OrderListFilters['status'])
        }
      >
        <option value="">Todos los estados</option>
        <option value="Draft">Borrador</option>
        <option value="Confirmed">Confirmado</option>
        <option value="Cancelled">Cancelado</option>
      </select>
      <select
        aria-label="Filtrar por cliente"
        className="compact-select"
        disabled={isCustomersDisabled}
        value={filters.customerId ?? ''}
        onChange={(event) => updateFilter('customerId', event.target.value)}
      >
        <option value="">Todos los clientes</option>
        {customers.map((customer) => (
          <option key={customer.id} value={customer.id}>
            {customer.name}
          </option>
        ))}
      </select>
      {isAdministrator ? (
        <select
          aria-label="Filtrar por responsable"
          className="compact-select"
          disabled={isUsersDisabled}
          value={filters.salesRepId ?? ''}
          onChange={(event) => updateFilter('salesRepId', event.target.value)}
        >
          <option value="">Todos los responsables</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
      ) : null}
      <select
        aria-label="Tipo de fecha"
        className="compact-select"
        value={filters.dateField ?? 'Created'}
        onChange={(event) => updateFilter('dateField', event.target.value as OrderListFilters['dateField'])}
      >
        <option value="Created">Fecha de creación</option>
        <option value="Confirmed">Fecha de confirmación</option>
      </select>
      <label className="compact-date-field">
        <span>Desde</span>
        <input
          className="compact-input"
          type="date"
          value={filters.dateFrom ?? ''}
          onChange={(event) => updateFilter('dateFrom', event.target.value)}
        />
      </label>
      <label className="compact-date-field">
        <span>Hasta</span>
        <input
          className="compact-input"
          type="date"
          value={filters.dateTo ?? ''}
          onChange={(event) => updateFilter('dateTo', event.target.value)}
        />
      </label>
      <button className="button button-secondary" type="button" onClick={onClear}>
        Limpiar filtros
      </button>
    </div>
  );
}
