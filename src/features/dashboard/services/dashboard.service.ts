import { apiClient } from 'app/api';
import type { OrderDashboardDto } from 'shared/models/api-models';

export const dashboardService = {
  getSummary: () => apiClient.get<OrderDashboardDto>('/Orders/dashboard').then((response) => response.data),
};
