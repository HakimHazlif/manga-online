'use client';

import { useMangaFavorite } from './useMangaFavorites';

export function useFavoriteCountForManga(mangaId: string) {
  const { useCount } = useMangaFavorite(mangaId);
  const { data, isLoading, error } = useCount();

  return {
    favoritesCount: data?.favoritesCount || 0,
    isLoading,
    error,
  };
}
