import { DASHBOARD_QUERY_KEY } from '@/features/dashboard/utils/queryKeys';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { MangaApiService } from '../services/manga.api.service';
import { MY_MANGA_QUERY_KEY } from './useMyManga';

const toastError = (fallback: string) => (error: Error) =>
  toast.error(error.message || fallback);

export const useMangaMutations = () => {
  const queryClient = useQueryClient();

  const onSuccess = (message: string) => {
    queryClient.invalidateQueries({ queryKey: [MY_MANGA_QUERY_KEY] });
    queryClient.invalidateQueries({ queryKey: [DASHBOARD_QUERY_KEY] });
    toast.success(message);
  };

  const create = useMutation({
    mutationFn: MangaApiService.create,
    onSuccess: () => onSuccess('تمت إضافة المانجا بنجاح'),
    onError: toastError('فشل إضافة المانجا'),
  });

  const update = useMutation({
    mutationFn: MangaApiService.updateForm,
    onSuccess: () => onSuccess('تم تعديل المانجا بنجاح'),
    onError: toastError('فشل تعديل المانجا'),
  });

  const remove = useMutation({
    mutationFn: MangaApiService.delete,
    onSuccess: () => onSuccess('تم حذف المانجا بنجاح'),
    onError: toastError('فشل حذف المانجا'),
  });

  return { create, update, remove };
};
