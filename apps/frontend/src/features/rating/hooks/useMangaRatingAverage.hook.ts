'use client';

import { mangaApi } from '@/constants/url';
import { MangaRating } from '@/features/manga/types/mangaStatics';
import { Responser } from '@/lib/api/fetcher';
import { useQuery } from '@tanstack/react-query';

export function useMangaRatingAverage(mangaId: string) {
  const { data, error, isLoading } = useQuery({
    queryKey: ['mangaRatingAverage', mangaId],
    queryFn: async () => {
      const fetcher = new Responser();
      return await fetcher.fetchOne<MangaRating>(
        `${mangaApi}/${mangaId}/ratings/average`,
        {
          errorType: 'silent',
        },
      );
    },
    enabled: !!mangaId,
  });

  return {
    ratingsAverage: data as MangaRating,
    isLoading,
    error,
  };
}
