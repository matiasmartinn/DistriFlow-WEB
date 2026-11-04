const statusLabels: Record<string, string> = {
  Active: 'Activo',
  Inactive: 'Inactivo',
  Discontinued: 'Discontinuado',
  Draft: 'Borrador',
  Confirmed: 'Confirmado',
  Cancelled: 'Cancelado',
  Canceled: 'Cancelado',
  Administrator: 'Administrador',
  SalesRep: 'Preventista',
  EmptyStock: 'Sin stock',
  NegativeStock: 'Stock negativo',
  Available: 'Disponible',
};

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{statusLabels[status] ?? status}</span>;
}
