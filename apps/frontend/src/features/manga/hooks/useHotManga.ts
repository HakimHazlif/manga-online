import { DASHBOARD_QUERY_KEY } from '@/features/dashboard/utils/queryKeys';
import { useQuery } from '@tanstack/react-query';
import { MangaApiService } from '../services/manga.api.service';

export const useHotManga = () =>
  useQuery({
    queryKey: [DASHBOARD_QUERY_KEY, 'hotManga'],
    queryFn: () => MangaApiService.getHot(),
  });
