'use client'


import { useMangaBookmark } from './useMangaBookmark';

export function useBookmarkCountForManga(mangaId: string) {
  const { useCount } = useMangaBookmark(mangaId);
  const { data, error, isLoading } = useCount();

  return {
    bookmarksCount: data?.bookmarksCount || 0,
    isLoading,
    error,
  };
}
