import { useQuery } from '@tanstack/react-query';
import { DASHBOARD_QUERY_KEY } from '../utils/queryKeys';
import { DashboardApiService } from '../services/dashboard.api.service';
import { useAllowedPermission } from './useAllowedPermission';

export const useDashboardStats = () => {
  const { isAllowed, isLoading } = useAllowedPermission('read_dashboard_stats');

  const query = useQuery({
    queryKey: [DASHBOARD_QUERY_KEY, 'stats'],
    queryFn: () => DashboardApiService.getStats(),
    enabled: isAllowed,
  });

  return {
    ...query,
    isLoading: isLoading || query.isLoading,
    isAllowed,
  };
};
