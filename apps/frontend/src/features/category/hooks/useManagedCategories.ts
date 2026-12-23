import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { CategoryApiService } from '../services/category.api.service';

export const MANAGED_CATEGORIES_QUERY_KEY = 'managedCategories';

export const useManagedCategories = (page: number) => {
  const { id: userId } = useAppSelector(user);

  return useQuery({
    queryKey: [MANAGED_CATEGORIES_QUERY_KEY, userId, page],
    queryFn: () => CategoryApiService.getManaged(page),
    enabled: !!userId,
    placeholderData: keepPreviousData,
    // The manga counts change from other pages: never trust a cached one.
    staleTime: 0,
  });
};
