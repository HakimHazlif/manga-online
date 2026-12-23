import { DASHBOARD_QUERY_KEY } from '@/features/dashboard/utils/queryKeys';
import { useQuery } from '@tanstack/react-query';
import { PostApiService } from '../services/post.api.service';
import { useAllowedPermission } from '@/features/dashboard/hooks/useAllowedPermission';

export const useRecentPosts = () => {
  const { isAllowed, isLoading } = useAllowedPermission('read_recent_posts');

  const query = useQuery({
    queryKey: [DASHBOARD_QUERY_KEY, 'recentPosts'],
    queryFn: () => PostApiService.getRecent(),
    enabled: isAllowed,
  });

  return {
    ...query,
    isLoading: isLoading || query.isLoading,
    isAllowed,
  };
};
