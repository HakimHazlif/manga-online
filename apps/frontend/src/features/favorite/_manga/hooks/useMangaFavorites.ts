'use client';

import { useUserList } from '@/hooks/useUserList';
import { favorites_errors } from '@/lib/error/errorMsg';
import { favorite_fulfilled } from '@/lib/fulfilled/successMsg';
import { MangaFavoriteApiService } from '@/features/favorite/_manga/services/mangaFavorite.api.service';

export function useMangaFavorite(mangaId: string) {
  const { useOne, useAdd, useRemove, useCount } = useUserList({
    itemId: mangaId,
    cacheKeys: ['favorite', 'manag'],
    getOne: async () => await MangaFavoriteApiService.get(mangaId),
    getCount: async () => await MangaFavoriteApiService.getCount(mangaId),
    addToList: MangaFavoriteApiService.addToList,
    removeFromList: MangaFavoriteApiService.removeFromList,
    fulfilledMessages: {
      remove: favorite_fulfilled.MANGA.DELETE,
      add: favorite_fulfilled.MANGA.ADD,
    },
    errorMessages: {
      remove: favorites_errors.MANGA.DELETE,
      add: favorites_errors.MANGA.ADD,
    },
  });

  return {
    useOne,
    useAdd,
    useRemove,
    useCount,
  };
}
