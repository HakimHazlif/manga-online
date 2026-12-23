import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { MangaApiService } from '../services/manga.api.service';
import { MangaListParams } from '../utils/mangaListParams';

export const MY_MANGA_QUERY_KEY = 'myManga';

/** The manga the user manages, filtered, searched, sorted and paged. */
export const useMyManga = (params: MangaListParams) => {
  const { id: userId } = useAppSelector(user);

  return useQuery({
    queryKey: [MY_MANGA_QUERY_KEY, userId, params],
    queryFn: () => MangaApiService.getByUser(params),
    enabled: !!userId,
    placeholderData: keepPreviousData,
  });
};

/** One manga for its management page. Fails with 403 when the user may not manage it. */
export const useManagedManga = (id: string) => {
  const { id: userId } = useAppSelector(user);

  return useQuery({
    queryKey: [MY_MANGA_QUERY_KEY, 'detail', userId, id],
    queryFn: () => MangaApiService.getManaged(id),
    enabled: !!userId && !!id,
    // A forbidden answer is final: retrying cannot change it.
    retry: false,
  });
};
