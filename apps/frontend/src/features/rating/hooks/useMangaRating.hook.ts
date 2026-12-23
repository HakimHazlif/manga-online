'use client';

import { useQuery } from '@tanstack/react-query';
import { useAppSelector } from '../../../hooks/globalState.hook';
import { isLoggedIn } from '@/store/slices/user.slice';
import { Rating } from '@/features/rating/types/rating';
import { mangaApi } from '@/constants/url';
import { Responser } from '@/lib/api/fetcher';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';

export function useMangaRating(mangaId: string): {
  mangaRating: Rating;
  isLoading: boolean;
  error: unknown;
  isRated: boolean;
  score: number;
  setScore: Dispatch<SetStateAction<number>>;
} {
  const isLoggedUser = useAppSelector(isLoggedIn);
  const [isRated, setIsRated] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);

  const { data, error, isLoading } = useQuery({
    queryKey: ['userMangaRating', mangaId],
    queryFn: async () => {
      const fetcher = new Responser();
      const url = `${mangaApi}/${mangaId}/ratings${!isLoggedUser ? '/guest' : ''}`;

      const data = await fetcher.fetchOne<Rating>(url, {
        options: {
          credentials: isLoggedUser ? 'include' : 'omit',
        },
        errorType: 'silent',
      });

      setScore(data?.score || 0);
      setIsRated(!!data?.id && data?.score > 0);
      return data;
    },
    enabled: !!mangaId,
  });

  useEffect(() => {
    setIsRated(!!data?.id && data?.score > 0);
    setScore(data?.score || 0);
  }, [data]);

  return {
    mangaRating: data as Rating,
    isLoading,
    error,
    isRated,
    score,
    setScore,
  };
}
