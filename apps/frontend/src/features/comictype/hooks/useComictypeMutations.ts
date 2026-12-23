import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ComictypeApiService } from '../services/comictype.api.service';
import { ComictypeBody } from '../types/comictype';
import { COMICTYPES_QUERY_KEY } from './useComictypes';

const toastError = (fallback: string) => (error: Error) =>
  toast.error(error.message || fallback);

export const useComictypeMutations = () => {
  const queryClient = useQueryClient();

  // Also after a failure: a refused delete means the shown counts are stale.
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: [COMICTYPES_QUERY_KEY] });

  const create = useMutation({
    mutationFn: (body: ComictypeBody) => ComictypeApiService.create(body),
    onSuccess: () => toast.success('تمت إضافة النوع بنجاح'),
    onError: toastError('فشل إضافة النوع'),
    onSettled: refresh,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: ComictypeBody }) =>
      ComictypeApiService.update(id, body),
    onSuccess: () => toast.success('تم حفظ النوع بنجاح'),
    onError: toastError('فشل تعديل النوع'),
    onSettled: refresh,
  });

  const remove = useMutation({
    mutationFn: (id: string) => ComictypeApiService.delete(id),
    onSuccess: () => toast.success('تم حذف النوع بنجاح'),
    onError: toastError('فشل حذف النوع'),
    onSettled: refresh,
  });

  return { create, update, remove };
};
