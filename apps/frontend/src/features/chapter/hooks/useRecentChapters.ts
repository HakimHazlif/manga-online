'use client';

import { useQuery } from '@tanstack/react-query';
import { DASHBOARD_QUERY_KEY } from '../../dashboard/utils/queryKeys';
import { ChapterApiService } from '@/features/chapter/services/chapter.api.service';
import { useAllowedPermission } from '@/features/dashboard/hooks/useAllowedPermission';

export const useRecentChapters = () => {
  const { isAllowed, isLoading } = useAllowedPermission('read_recent_chapters');

  const query = useQuery({
    queryKey: [DASHBOARD_QUERY_KEY, 'recentChapters'],
    queryFn: () => ChapterApiService.getRecent(),
    enabled: isAllowed,
  });

  return {
    ...query,
    isLoading: isLoading || query.isLoading,
    isAllowed,
  };
};
