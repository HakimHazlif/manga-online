'use client';

import { isLoggedIn } from '@/store/slices/user.slice';
import { useAppSelector } from '../../../../hooks/globalState.hook';
import toast from 'react-hot-toast';
import { Dispatch, SetStateAction, useState } from 'react';
import { FORRBIDEN_MSG } from '@/lib/error/errorMsg';
import { useMangaBookmark } from './useMangaBookmark';
import { BookmarkStatus } from '../../enums/bookmarkStatus';

export function useMangaBookmarkActions(
  mangaId: string,
  onClose: () => void,
): {
  isLoading: boolean;
  isActionPending: boolean;
  bookmarkStatus: BookmarkStatus;
  setBookmarkStatus: Dispatch<SetStateAction<BookmarkStatus>>;
  isBooked: boolean;
  onRemove: () => void;
  onAdd: () => void;
} {
  const isLoggedUser = useAppSelector(isLoggedIn);

  const { useOne, useAdd, useRemove } = useMangaBookmark(mangaId);
  const { data: booked, isLoading } = useOne();
  const isBooked = !!booked?.id;

  const [bookmarkStatus, setBookmarkStatus] = useState<BookmarkStatus>(() =>
    booked ? booked.status : BookmarkStatus.Planned,
  );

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

    add(
      { id: mangaId, status: bookmarkStatus },
      {
        onSuccess: () => onClose(),
      },
    );
  }

  return {
    isActionPending: isAdding || isRemoving,
    isLoading,
    bookmarkStatus,
    setBookmarkStatus,
    isBooked,
    onRemove,
    onAdd,
  };
}
