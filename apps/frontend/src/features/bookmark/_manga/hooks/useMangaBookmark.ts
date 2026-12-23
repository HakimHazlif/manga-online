'use client';

import { useUserList } from '@/hooks/useUserList';
import { bookmarks_errors } from '@/lib/error/errorMsg';
import { bookmark_fulfilled } from '@/lib/fulfilled/successMsg';
import { MangaBookmarkApiService } from '@/features/bookmark/_manga/services/mangaBookmark.api.service';

export function useMangaBookmark(mangaId: string) {
  const { useOne, useAdd, useRemove, useUpdate, useCount } = useUserList({
    itemId: mangaId,
    cacheKeys: ['bookmark', 'manag'],
    getOne: async () => await MangaBookmarkApiService.get(mangaId),
    getCount: async () => await MangaBookmarkApiService.getCount(mangaId),
    updateItem: MangaBookmarkApiService.updateStatus,
    addToList: MangaBookmarkApiService.addToList,
    removeFromList: MangaBookmarkApiService.removeFromList,
    fulfilledMessages: {
      remove: bookmark_fulfilled.MANGA.DELETE,
      add: bookmark_fulfilled.MANGA.ADD,
      update: bookmark_fulfilled.MANGA.UPDATE_STATUS,
    },
    errorMessages: {
      remove: bookmarks_errors.MANGA.DELETE,
      add: bookmarks_errors.MANGA.ADD,
      update: bookmarks_errors.MANGA.UPDATE_STATUS,
    },
  });

  return {
    useOne,
    useAdd,
    useRemove,
    useUpdate,
    useCount,
  };
}
