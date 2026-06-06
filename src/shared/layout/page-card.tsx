import type { PropsWithChildren, ReactNode } from 'react';

interface PageCardProps extends PropsWithChildren {
  title?: string;
  description?: string;
  actions?: ReactNode;
}

export function PageCard({ title, description, actions, children }: PageCardProps) {
  return (
    <section className="page-card">
      {title || actions ? (
        <header className="card-header">
          <div>
            {title ? <h2>{title}</h2> : null}
            {description ? <p>{description}</p> : null}
          </div>
          {actions}
        </header>
      ) : null}
      {children}
    </section>
  );
}
