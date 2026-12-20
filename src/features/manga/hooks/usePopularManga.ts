import { useQuery } from '@tanstack/react-query';
import { MangaApiService } from '../services/manga.api.service';

/**
 * The most viewed manga. Outside the dashboard query key on purpose: the order
 * does not depend on which manga are hot, so a toggle must not refetch it.
 */
export const usePopularManga = () =>
  useQuery({
    queryKey: ['popularManga'],
    queryFn: () => MangaApiService.getPopularLive(),
    staleTime: 5 * 60 * 1000,
  });
