export interface ProblemDetails {
  type?: string;
  title: string;
  status?: number;
  detail?: string;
  instance?: string;
  code?: string;
  traceId?: string;
}

export const getProblemMessage = (error: ProblemDetails | null | undefined) =>
  error?.detail ?? error?.title ?? 'No pudimos completar la operación.';
