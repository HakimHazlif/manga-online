'use client';

import { MangaApiService } from '@/features/manga/services/manga.api.service';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';

export const useAllMangaChapters = () => {
  const { slug } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ['all-chapters', slug],
    queryFn: async () => await MangaApiService.getAllChapters(slug as string),
    enabled: !!slug && typeof slug === 'string' && !Array.isArray(slug),
    staleTime: 1000 * 60 * 60 * 24,
  });

  return { chapters: data, isLoading };
};
