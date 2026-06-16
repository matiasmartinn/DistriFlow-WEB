import { QueryState } from 'shared/components/query-state';
import { Page, PageCard } from 'shared/layout';

import { DistributorConfigurationForm } from '../components';
import { useDistributorConfiguration, useUpdateDistributorConfiguration } from '../hooks';

export function SettingsPageContainer() {
  const configuration = useDistributorConfiguration();
  const updateConfiguration = useUpdateDistributorConfiguration();

  return (
    <Page
      title="Configuración"
      description="Administrá reglas operativas de stock, precios y numeración del tenant."
    >
      <PageCard
        title="Configuración operativa"
        description="Estos valores se toman del backend y aplican a las próximas operaciones."
      >
        <div className="card-body">
          <QueryState
            isLoading={configuration.isLoading}
            error={configuration.error ?? null}
            isEmpty={!configuration.data}
            emptyTitle="No hay configuración cargada"
            emptyDescription="El backend todavía no devolvió la configuración del tenant."
          >
            {configuration.data ? (
              <DistributorConfigurationForm
                configuration={configuration.data}
                error={updateConfiguration.error ?? null}
                isSubmitting={updateConfiguration.isPending}
                onSubmit={(request) => updateConfiguration.mutate(request)}
              />
            ) : null}
          </QueryState>
        </div>
      </PageCard>
    </Page>
  );
}
