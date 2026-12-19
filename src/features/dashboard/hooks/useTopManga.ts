import { useQuery } from '@tanstack/react-query';
import { DASHBOARD_QUERY_KEY } from '../utils/queryKeys';
import { MangaApiService } from '@/features/manga/services/manga.api.service';

export const useTopManga = () =>
  useQuery({
    queryKey: [DASHBOARD_QUERY_KEY, 'topManga'],
    // the public pages cache this list; the dashboard must show the latest
    // counts, otherwise "refresh data" has no effect on this panel
    queryFn: () => MangaApiService.getPopular({ cache: 'no-cache' }),
    select: (manga) => manga.slice(0, 5),
  });
