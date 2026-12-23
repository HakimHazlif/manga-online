import { useQuery } from '@tanstack/react-query';
import { DASHBOARD_QUERY_KEY, GROWTH_MONTHS } from '../utils/queryKeys';
import { DashboardApiService } from '../services/dashboard.api.service';
import { useAllowedPermission } from './useAllowedPermission';

export const useContentGrowth = () => {
  const { isAllowed, isLoading } = useAllowedPermission(
    'read_dashboard_growth',
  );

  const query = useQuery({
    queryKey: [DASHBOARD_QUERY_KEY, 'growth', GROWTH_MONTHS],
    queryFn: () => DashboardApiService.getGrowth(GROWTH_MONTHS),
    enabled: isAllowed,
  });

  return {
    ...query,
    isLoading: isLoading || query.isLoading,
    isAllowed,
  };
};
