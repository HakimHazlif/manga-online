import { MY_MANGA_QUERY_KEY } from '@/features/manga/hooks/useMyManga';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { CategoryApiService } from '../services/category.api.service';
import {
  CATEGORY_MANGA_QUERY_KEY,
  MANAGED_CATEGORY_QUERY_KEY,
} from './useCategoryManga';
import { MANAGED_CATEGORIES_QUERY_KEY } from './useManagedCategories';

const toastError = (fallback: string) => (error: Error) =>
  toast.error(error.message || fallback);

/** Binds and unbinds manga. Unbinding only removes the link, never the manga. */
export const useCategoryMangaMutations = (categoryId: string) => {
  const queryClient = useQueryClient();

  // The lists, the counts and the manga's own categories all change.
  const refresh = () =>
    [
      CATEGORY_MANGA_QUERY_KEY,
      MANAGED_CATEGORY_QUERY_KEY,
      MANAGED_CATEGORIES_QUERY_KEY,
      MY_MANGA_QUERY_KEY,
    ].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));

  const bind = useMutation({
    mutationFn: (mangaId: string) =>
      CategoryApiService.bindManga(categoryId, mangaId),
    onSuccess: () => toast.success('تم ربط المانجا بالتصنيف'),
    onError: toastError('فشل ربط المانجا بالتصنيف'),
    // A refused bind (already bound) means the picker is stale: reload anyway.
    onSettled: refresh,
  });

  const unbind = useMutation({
    mutationFn: (mangaId: string) =>
      CategoryApiService.unbindManga(categoryId, mangaId),
    onSuccess: () => toast.success('تم فك ارتباط المانجا بالتصنيف'),
    onError: toastError('فشل فك ارتباط المانجا بالتصنيف'),
    onSettled: refresh,
  });

  /** There is no bulk endpoint: one request per manga, all of them attempted. */
  const unbindMany = useMutation({
    mutationFn: async (mangaIds: string[]) => {
      const results = await Promise.allSettled(
        mangaIds.map((mangaId) =>
          CategoryApiService.unbindManga(categoryId, mangaId),
        ),
      );
      const failed = results.filter(
        ({ status }) => status === 'rejected',
      ).length;

      return { total: mangaIds.length, failed };
    },
    onSuccess: ({ total, failed }) => {
      if (failed === 0) toast.success('تم فك ارتباط المانجا المحددة');
      else toast.error(`تعذر فك ارتباط ${failed} من أصل ${total} مانجا`);
    },
    onError: toastError('فشل فك ارتباط المانجا المحددة'),
    onSettled: refresh,
  });

  const unbindAll = useMutation({
    mutationFn: () => CategoryApiService.unbindAllManga(categoryId),
    onSuccess: () => toast.success('تم فك ارتباط كل مانجا التصنيف'),
    onError: toastError('فشل فك ارتباط مانجا التصنيف'),
    onSettled: refresh,
  });

  return { bind, unbind, unbindMany, unbindAll };
};
