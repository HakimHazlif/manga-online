import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { MangaApiService } from '@/features/manga/services/manga.api.service';
import { ChapterApiService } from '../services/chapter.api.service';
import { ChapterListParams } from '../utils/chapterListParams';

export const MY_CHAPTERS_QUERY_KEY = 'myChapters';

/** The chapters the user manages, filtered, searched, sorted and paged. */
export const useMyChapters = (params: ChapterListParams) => {
  const { id: userId } = useAppSelector(user);

  return useQuery({
    queryKey: [MY_CHAPTERS_QUERY_KEY, userId, params],
    queryFn: () => ChapterApiService.getMine(params),
    enabled: !!userId,
    placeholderData: keepPreviousData,
  });
};

/**
 * EVERY chapter of one manga, whoever created it: the list shows what the
 * user may not manage too. The `myChapters` key prefix lets the chapter
 * mutations refresh it.
 */
export const useManagedMangaChapters = (
  mangaId: string,
  params: ChapterListParams,
) => {
  const { id: userId } = useAppSelector(user);

  return useQuery({
    queryKey: [MY_CHAPTERS_QUERY_KEY, 'ofManga', userId, mangaId, params],
    queryFn: () => MangaApiService.getManagedChapters(mangaId, params),
    enabled: !!userId && !!mangaId,
    placeholderData: keepPreviousData,
  });
};

export const useChapterPages = (chapterId: string) =>
  useQuery({
    queryKey: [MY_CHAPTERS_QUERY_KEY, 'pages', chapterId],
    queryFn: () => ChapterApiService.getPages(chapterId),
    // Always edit the latest pages, never a cached order.
    staleTime: 0,
    gcTime: 0,
  });
