export interface ProblemDetails {
  type?: string;
  title: string;
  status?: number;
  detail?: string;
  instance?: string;
  code?: string;
  traceId?: string;
  extensions?: {
    code?: string;
    traceId?: string;
    [key: string]: unknown;
  };
}

export const getProblemMessage = (error: ProblemDetails | null | undefined) => {
  if (error?.code === 'order.concurrency_conflict' || error?.code === 'stock.change_conflict') {
    return 'Otra operación modificó estos datos. Cerrá el formulario y volvé a abrirlo para revisar los valores actualizados antes de guardar.';
  }

  return error?.detail ?? error?.title ?? 'No pudimos completar la operación.';
};
