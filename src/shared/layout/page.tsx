import type { PropsWithChildren, ReactNode } from 'react';

import { PageHeader } from './page-header';

interface PageProps extends PropsWithChildren {
  title: string;
  description: string;
  actions?: ReactNode;
}

export function Page({ title, description, actions, children }: PageProps) {
  return (
    <main className="page">
      <PageHeader title={title} description={description} actions={actions} />
      {children}
    </main>
  );
}
