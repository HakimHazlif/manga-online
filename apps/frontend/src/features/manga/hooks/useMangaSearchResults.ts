import { useQuery } from '@tanstack/react-query';
import { MangaApiService } from '../services/manga.api.service';

export const useMangaSearchResults = (query: string) =>
  useQuery({
    queryKey: ['mangaSearch', query],
    queryFn: () => MangaApiService.search(query),
    enabled: query.length > 1,
  });
