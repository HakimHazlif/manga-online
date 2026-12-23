import { DASHBOARD_QUERY_KEY } from '@/features/dashboard/utils/queryKeys';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ChapterApiService } from '../services/chapter.api.service';
import {
  CreateChapterPayload,
  SyncPagesPayload,
  UpdateChapterPayload,
} from '../types/chapterManagement';
import { MY_CHAPTERS_QUERY_KEY } from './useMyChapters';

const toastError = (fallback: string) => (error: Error) =>
  toast.error(error.message || fallback);

type SaveChapterArgs = {
  /** Metadata changes; omitted when nothing changed. */
  update?: UpdateChapterPayload;
  /** Page changes; omitted when nothing changed. */
  pages?: SyncPagesPayload;
};

export const useChapterMutations = () => {
  const queryClient = useQueryClient();

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: [MY_CHAPTERS_QUERY_KEY] });
    queryClient.invalidateQueries({ queryKey: [DASHBOARD_QUERY_KEY] });
  };

  const create = useMutation({
    mutationFn: (payload: CreateChapterPayload) =>
      ChapterApiService.create(payload),
    onSuccess: () => {
      refresh();
      toast.success('تمت إضافة الفصل بنجاح');
    },
    onError: toastError('فشل إضافة الفصل'),
  });

  // Metadata first, then pages: a failed page sync never hides a saved rename.
  const save = useMutation({
    mutationFn: async ({ update, pages }: SaveChapterArgs) => {
      if (update) await ChapterApiService.update(update);
      if (pages) await ChapterApiService.syncPages(pages);
    },
    onSuccess: () => toast.success('تم حفظ الفصل بنجاح'),
    onError: toastError('فشل حفظ الفصل'),
    onSettled: refresh,
  });

  const remove = useMutation({
    mutationFn: (id: string) => ChapterApiService.delete(id),
    onSuccess: () => {
      refresh();
      toast.success('تم حذف الفصل بنجاح');
    },
    onError: toastError('فشل حذف الفصل'),
  });

  return { create, save, remove };
};
