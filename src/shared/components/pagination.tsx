interface PaginationProps {
  page: number;
  pageSize: number;
  totalCount?: number;
  totalPages?: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function Pagination({
  page,
  pageSize,
  totalCount,
  totalPages,
  isLoading,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  return (
    <nav className="pagination" aria-label="Paginación">
      <span role="status" aria-live="polite">
        {isLoading
          ? "Cargando resultados..."
          : totalCount === undefined
            ? "Resultados no disponibles"
            : `${totalCount} registros · Página ${page} de ${Math.max(1, totalPages ?? 0)}`}
      </span>
      <label>
        Filas por página{" "}
        <select
          value={pageSize}
          disabled={isLoading}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
        >
          {[20, 50, 100].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
      <button
        className="button button-secondary button-small"
        type="button"
        disabled={isLoading || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Anterior
      </button>
      <button
        className="button button-secondary button-small"
        type="button"
        disabled={isLoading || totalPages === undefined || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Siguiente
      </button>
    </nav>
  );
}
