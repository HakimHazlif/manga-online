import { useQuery } from '@tanstack/react-query';
import { DASHBOARD_QUERY_KEY } from '../utils/queryKeys';
import { MangaApiService } from '@/features/manga/services/manga.api.service';
import { useAllowedPermission } from './useAllowedPermission';

export const useMangaStatuses = () => {
  const { isAllowed, isLoading } = useAllowedPermission('read_manga_statuses');

  const query = useQuery({
    queryKey: [DASHBOARD_QUERY_KEY, 'mangaStatuses'],
    queryFn: () => MangaApiService.getStatuses(),
    enabled: isAllowed,
  });

  return {
    ...query,
    isLoading: isLoading || query.isLoading,
    isAllowed,
  };
};
