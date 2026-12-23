import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ComictypeApiService } from '../services/comictype.api.service';
import { COMICTYPES_QUERY_KEY } from './useComictypes';

export const useManagedComictypes = (page: number) => {
  const { id: userId } = useAppSelector(user);

  return useQuery({
    // Under the comic types key, so one invalidation refreshes both lists.
    queryKey: [COMICTYPES_QUERY_KEY, 'managed', userId, page],
    queryFn: () => ComictypeApiService.getManaged(page),
    enabled: !!userId,
    placeholderData: keepPreviousData,
    // Manga counts change elsewhere and decide whether a type can be deleted.
    staleTime: 0,
  });
};
