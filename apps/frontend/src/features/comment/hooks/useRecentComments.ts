import { useAllowedPermission } from '@/features/dashboard/hooks/useAllowedPermission';
import { DashboardApiService } from '@/features/dashboard/services/dashboard.api.service';
import { DASHBOARD_QUERY_KEY } from '@/features/dashboard/utils/queryKeys';
import { useQuery } from '@tanstack/react-query';

export const useRecentComments = () => {
  const { isAllowed, isLoading } = useAllowedPermission('read_recent_comments');

  const query = useQuery({
    queryKey: [DASHBOARD_QUERY_KEY, 'recentComments'],
    queryFn: () => DashboardApiService.getRecentComments(),
    enabled: isAllowed,
  });

  return {
    ...query,
    isLoading: isLoading || query.isLoading,
    isAllowed,
  };
};
