import { apiClient } from 'app/api';
import type {
  DistributorConfigurationDto,
  PriceFallbackPolicy,
  StockPolicy,
} from 'shared/models/api-models';

export interface UpdateDistributorConfigurationRequestDto {
  stockPolicy: StockPolicy;
  priceFallbackPolicy: PriceFallbackPolicy;
  orderNumberPrefix: string | null;
  nextOrderNumber: number;
  timeZone: string;
}

export const settingsService = {
  getCurrentDistributorConfiguration: () =>
    apiClient
      .get<DistributorConfigurationDto>('/DistributorConfigurations/current')
      .then((response) => response.data),
  updateDistributorConfiguration: (request: UpdateDistributorConfigurationRequestDto) =>
    apiClient
      .put<DistributorConfigurationDto>('/DistributorConfigurations/current', request)
      .then((response) => response.data),
};
