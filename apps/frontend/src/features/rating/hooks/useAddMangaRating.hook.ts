'use client';

import { MangaRatingApiService } from '@/features/manga/services/mangaRating.api.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export function useAddMangaRating() {
  const { mutate, error, isPending } = useMutation({
    mutationFn: MangaRatingApiService.add,
    onSuccess: () => {
      toast.success('تم إضافة تقييم للمانجا بنجاح');
    },
    onError: (error: unknown) => {
      let message = 'فشل إضافة تقييم للمانجا';

      // If it's a native Error
      if (error instanceof Error) {
        message = error.message;
      }
      toast.error(message);
    },
  });

  return { addMangaRating: mutate, isLoading: isPending, error };
}
