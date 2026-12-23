'use client';

import { mangaApi } from '@/constants/url';
import { Manga } from '@/features/manga/types/manga';
import { Responser } from '@/lib/api/fetcher';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';

export const useSimilarManga = () => {
  const { slug } = useParams();

  const { data: similarManga, isLoading } = useQuery({
    queryKey: ['similarManga'],
    queryFn: async () => {
      const fetcher = new Responser();
      const mangaRes = await fetcher.fetchMany<Manga>(
        `${mangaApi}/slug/${slug}/similar`,
        { defaultErrorMsg: 'فشل في جلب المانغا' },
      );

      return mangaRes.data;
    },
    enabled: !!slug,
  });

  return { similarManga, isLoading };
};
