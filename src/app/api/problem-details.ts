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

export const getProblemMessage = (error: ProblemDetails | null | undefined) =>
  error?.detail ?? error?.title ?? 'No pudimos completar la operación.';
