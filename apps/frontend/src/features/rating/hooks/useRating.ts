'use client';

import { isLoggedIn } from '@/store/slices/user.slice';
import { useAppSelector } from '../../../hooks/globalState.hook';
import { useAddMangaRating } from './useAddMangaRating.hook';
import { useUpdateMangaRating } from './useUpateMangaRating.hook';
import { useQueryClient } from '@tanstack/react-query';

export function useRating(
  mangaId: string,
  onClose?: () => void,
): {
  isLoading: boolean;
  handleRating: (isRated: boolean, score: number) => void;
} {
  const queryClient = useQueryClient();
  const isLoggedUser = useAppSelector(isLoggedIn);

  const { addMangaRating, isLoading: isAdding } = useAddMangaRating();
  const { updateMangaRating, isLoading: isUpdating } = useUpdateMangaRating();

  function handleRating(isRated: boolean, score: number) {
    const ratingMutationObj = {
      mangaId,
      score,
      byGuest: isLoggedUser ? false : true,
    };
    const mutationOptions = {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['userMangaRating', mangaId],
        });
        queryClient.invalidateQueries({
          queryKey: ['mangaRatingAverage', mangaId],
        });
        onClose?.();
        console.log('handleRating:', { ratingMutationObj, mutationOptions });
      },
    };

    if (isRated) updateMangaRating(ratingMutationObj, mutationOptions);
    else addMangaRating(ratingMutationObj, mutationOptions);
  }

  return {
    isLoading: isAdding || isUpdating,
    handleRating,
  };
}
