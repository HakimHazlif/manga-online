import { MY_MANGA_QUERY_KEY } from '@/features/manga/hooks/useMyManga';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { CategoryApiService } from '../services/category.api.service';
import {
  CreateCategoryBody,
  UpdateCategoryBody,
} from '@manga-online/contracts';
import { CATEGORIES_QUERY_KEY } from './useCategories';
import { MANAGED_CATEGORY_QUERY_KEY } from './useCategoryManga';
import { MANAGED_CATEGORIES_QUERY_KEY } from './useManagedCategories';

const toastError = (fallback: string) => (error: Error) =>
  toast.error(error.message || fallback);

export const useCategoryMutations = () => {
  const queryClient = useQueryClient();

  // Category names also appear in the manga form and the manga list.
  const refresh = () => {
    [
      MANAGED_CATEGORIES_QUERY_KEY,
      MANAGED_CATEGORY_QUERY_KEY,
      CATEGORIES_QUERY_KEY,
      MY_MANGA_QUERY_KEY,
    ].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
  };

  const create = useMutation({
    mutationFn: (body: CreateCategoryBody) => CategoryApiService.create(body),
    onSuccess: () => {
      refresh();
      toast.success('تمت إضافة التصنيف بنجاح');
    },
    onError: toastError('فشل إضافة التصنيف'),
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateCategoryBody }) =>
      CategoryApiService.update(id, body),
    onSuccess: () => {
      refresh();
      toast.success('تم حفظ التصنيف بنجاح');
    },
    onError: toastError('فشل تعديل التصنيف'),
  });

  const remove = useMutation({
    mutationFn: (id: string) => CategoryApiService.delete(id),
    onSuccess: () => toast.success('تم حذف التصنيف بنجاح'),
    onError: toastError('فشل حذف التصنيف'),
    // A refused delete means the shown count is stale: reload in both cases.
    onSettled: refresh,
  });

  return { create, update, remove };
};
