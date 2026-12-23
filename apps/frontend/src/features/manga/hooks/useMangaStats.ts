'use client';

import { useQuery } from '@tanstack/react-query';
import { MangaApiService } from '../services/manga.api.service';

export function useMangaStats(mangaId: string) {
  return useQuery({
    queryKey: ['mangaStats', mangaId],
    queryFn: () => MangaApiService.getStats(mangaId),
    enabled: !!mangaId,
  });
}
