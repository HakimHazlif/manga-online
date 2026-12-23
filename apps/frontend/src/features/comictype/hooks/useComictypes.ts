import { useQuery } from '@tanstack/react-query';
import { ComictypeApiService } from '../services/comictype.api.service';

export const COMICTYPES_QUERY_KEY = 'comictypes';

export const useComictypes = () =>
  useQuery({
    queryKey: [COMICTYPES_QUERY_KEY],
    queryFn: () => ComictypeApiService.getAll(),
    staleTime: 10 * 60 * 1000,
  });
