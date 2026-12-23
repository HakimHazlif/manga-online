import {
  MangaListParams,
  toMangaListQuery,
} from '@/features/manga/utils/mangaListParams';
import {
  toQueryString,
  toSearchQuery,
} from '@/features/dashboard/utils/listParams';
import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { CategoryApiService } from '../services/category.api.service';

export const MANAGED_CATEGORY_QUERY_KEY = 'managedCategory';
export const CATEGORY_MANGA_QUERY_KEY = 'categoryManga';

/** One category for its management page. Fails with 403 without `manage_category_list`. */
export const useManagedCategory = (id: string) => {
  const { id: userId } = useAppSelector(user);

  return useQuery({
    queryKey: [MANAGED_CATEGORY_QUERY_KEY, userId, id],
    queryFn: () => CategoryApiService.getManagedOne(id),
    enabled: !!userId && !!id,
    // A forbidden answer is final, and the count must never be a stale one.
    retry: false,
    staleTime: 0,
  });
};

/** The manga bound to the category, filtered, searched, sorted and paged. */
export const useCategoryManga = (
  categoryId: string,
  params: MangaListParams,
) => {
  const { id: userId } = useAppSelector(user);

  return useQuery({
    queryKey: [CATEGORY_MANGA_QUERY_KEY, userId, categoryId, 'bound', params],
    queryFn: () =>
      CategoryApiService.getManagedManga(categoryId, toMangaListQuery(params)),
    enabled: !!userId && !!categoryId,
    placeholderData: keepPreviousData,
  });
};

/** The manga that are not bound to the category yet, for the "add manga" picker. */
export const useUnboundManga = (
  categoryId: string,
  { search, page }: { search: string; page: number },
) => {
  const { id: userId } = useAppSelector(user);

  return useQuery({
    queryKey: [
      CATEGORY_MANGA_QUERY_KEY,
      userId,
      categoryId,
      'unbound',
      search,
      page,
    ],
    queryFn: () =>
      CategoryApiService.getManagedManga(
        categoryId,
        toQueryString({
          bound: 'false',
          page,
          limit: 8,
          search: toSearchQuery(search),
          sortBy: 'createdAt',
          sortOrder: 'DESC',
        }),
      ),
    enabled: !!userId && !!categoryId,
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
};
