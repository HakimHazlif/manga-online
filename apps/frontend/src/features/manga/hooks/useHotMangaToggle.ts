import { DASHBOARD_QUERY_KEY } from '@/features/dashboard/utils/queryKeys';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { MangaApiService } from '../services/manga.api.service';
import { MY_MANGA_QUERY_KEY } from './useMyManga';
import { Manga } from '../types/manga';
import { useState } from 'react';

export type HotToggleManga = Pick<Manga, 'id' | 'name'>;

type HotToggleVariables = { manga: HotToggleManga; hot: boolean };

type UseHotMangaToggleOptions = {
  /** Called once the server has saved the change, for every manga. */
  onToggled?: (manga: HotToggleManga, hot: boolean) => void;
};

export const useHotMangaToggle = ({
  onToggled,
}: UseHotMangaToggleOptions = {}) => {
  const queryClient = useQueryClient();
  // Rows can be toggled at the same time, so one `variables` value is not enough.
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(new Set());

  const setPending = (id: string, isPending: boolean) =>
    setPendingIds((current) => {
      const next = new Set(current);
      if (isPending) next.add(id);
      else next.delete(id);
      return next;
    });

  const mutation = useMutation({
    mutationFn: ({ manga, hot }: HotToggleVariables) =>
      MangaApiService.update({ id: manga.id, body: { hot } }),
    onMutate: ({ manga }) => setPending(manga.id, true),
    onSettled: (_data, _error, { manga }) => setPending(manga.id, false),
    onSuccess: (_, { manga, hot }) => {
      queryClient.invalidateQueries({ queryKey: [DASHBOARD_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MY_MANGA_QUERY_KEY] });
      // A removal is confirmed by the undo notice, so it needs no toast.
      if (hot) toast.success('أضيفت المانجا إلى الساخنة');
      onToggled?.(manga, hot);
    },
    onError: (error: Error) =>
      toast.error(error.message || 'فشل تحديث المانجا الساخنة'),
  });

  return { toggle: mutation.mutate, pendingIds };
};
