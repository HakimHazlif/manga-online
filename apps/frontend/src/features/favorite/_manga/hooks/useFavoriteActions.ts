'use client';

import { useAppSelector } from '@/hooks/globalState.hook';
import { isLoggedIn } from '@/store/slices/user.slice';
import { FORRBIDEN_MSG } from '@/lib/error/errorMsg';
import toast from 'react-hot-toast';
import { useMangaFavorite } from './useMangaFavorites';

export function useFavoriteActions(mangaId: string) {
  const isLoggedUser = useAppSelector(isLoggedIn);

  const { useOne: useFavorited, useAdd, useRemove } = useMangaFavorite(mangaId);
  const { data: favorited, isLoading: isFetching } = useFavorited();

  const { mutate: add, isPending: isAdding } = useAdd();
  const { mutate: remove, isPending: isRemoving } = useRemove();

  function onRemove() {
    if (!isLoggedUser) {
      toast.error(FORRBIDEN_MSG);
      return;
    }

    remove({ id: mangaId });
  }

  function onAdd() {
    if (!isLoggedUser) {
      toast.error(FORRBIDEN_MSG);
      return;
    }

    add({ id: mangaId });
  }

  return {
    isAdding,
    onAdd,
    isRemoving,
    remove,
    onRemove,
    isFetching,
    isFavorited: !!favorited?.id,
  };
}
