'use client';

import { MangaApiService } from '@/features/manga/services/manga.api.service';
import { useQuery } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'next/navigation';

export const useMangaChapters = () => {
  const { slug } = useParams();
  const searchParams = useSearchParams();

  const currentPage: number = Number(searchParams.get('page')) || 1;
  const sortOrder: string = searchParams.get('sortOrder') || 'DESC';
  const orderIsCorrect = sortOrder === 'ASC' || sortOrder === 'DESC';

  const { data, isLoading } = useQuery({
    queryKey: ['chapters', slug, currentPage, sortOrder],
    queryFn: async () => {
      return await MangaApiService.getChapters({
        mangaSlug: slug as string,
        sortOrder: sortOrder as 'ASC' | 'DESC',
        currentPage,
      });
    },
    enabled:
      !!slug &&
      typeof slug === 'string' &&
      !Array.isArray(slug) &&
      !isNaN(currentPage) &&
      orderIsCorrect,
  });

  return { chapters: data?.data, pagination: data?.pagination, isLoading };
};
