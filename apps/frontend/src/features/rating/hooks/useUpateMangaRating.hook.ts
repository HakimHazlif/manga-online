'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { MangaRatingApiService } from '@/features/manga/services/mangaRating.api.service';

export function useUpdateMangaRating() {
  const { mutate, error, isPending } = useMutation({
    mutationFn: MangaRatingApiService.update,
    onSuccess: () => {
      toast.success('تم تحديث تقييم المانجا بنجاح');
    },
    onError: (error: unknown) => {
      let message = 'فشل تحديث تقييم المانجا';

      // If it's a native Error
      if (error instanceof Error) {
        message = error.message;
      }
      toast.error(message);
    },
  });

  return { updateMangaRating: mutate, isLoading: isPending, error };
}
