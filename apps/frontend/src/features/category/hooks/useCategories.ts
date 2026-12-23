import { useQuery } from '@tanstack/react-query';
import { CategoryApiService } from '../services/category.api.service';

export const CATEGORIES_QUERY_KEY = 'categories';

export const useCategories = () =>
  useQuery({
    queryKey: [CATEGORIES_QUERY_KEY],
    queryFn: () => CategoryApiService.getAll(),
    staleTime: 5 * 60 * 1000,
  });
