import { useQuery } from '@tanstack/react-query';

import type { ProblemDetails } from 'app/api';
import type { OrderDashboardDto } from 'shared/models/api-models';

import { dashboardService } from '../services/dashboard.service';

export const useDashboard = () =>
  useQuery<OrderDashboardDto, ProblemDetails>({
    queryKey: ['orders', 'dashboard'],
    queryFn: dashboardService.getSummary,
    staleTime: 15_000,
    refetchInterval: (query) => {
      const nextDay = query.state.data?.nextDayStartsAtUtc;
      return nextDay ? Math.max(1_000, Math.min(60_000, Date.parse(nextDay) - Date.now())) : 60_000;
    },
  });
