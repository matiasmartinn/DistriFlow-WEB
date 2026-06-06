import type { PropsWithChildren } from 'react';

import { getProblemMessage } from 'app/api';
import type { ProblemDetails } from 'app/api';

import { EmptyState } from './empty-state';
import { LoadingState } from './loading-state';

interface QueryStateProps extends PropsWithChildren {
  isLoading: boolean;
  error: ProblemDetails | null;
  isEmpty: boolean;
  emptyTitle: string;
  emptyDescription: string;
}

export function QueryState({
  isLoading,
  error,
  isEmpty,
  emptyTitle,
  emptyDescription,
  children,
}: QueryStateProps) {
  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <EmptyState title="No se pudieron cargar los datos" description={getProblemMessage(error)} />;
  }

  if (isEmpty) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return children;
}
