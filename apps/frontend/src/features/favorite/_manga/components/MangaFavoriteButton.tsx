'use client';

import OutlineButton from '@/components/ui/buttons/OutlineButton';
import SolidButton from '@/components/ui/buttons/SolidButton';
import Spinner from '@/components/ui/loading/Spinner';
import { useFavoriteActions } from '@/features/favorite/_manga/hooks/useFavoriteActions';
import { CiHeart } from 'react-icons/ci';
import { FaHeart } from 'react-icons/fa';

const MangaFavoriteButton = ({ mangaId }: { mangaId: string }) => {
  const { onAdd, onRemove, isAdding, isRemoving, isFetching, isFavorited } =
    useFavoriteActions(mangaId);

  const isActionPending = isAdding || isRemoving;

  return (
    <>
      {isFavorited ? (
        <SolidButton
          paddings="xs:px-5 px-2"
          className="max-w-44 min-w-36 flex justify-center text-base md:text-lg h-11"
          background="bg-red-500"
          onClick={onRemove}
        >
          <>
            {isActionPending || isFetching ? (
              <Spinner size={24} color="text-white" />
            ) : (
              <FaHeart size={24} className="text-red-300" />
            )}
            <span>أعجبني</span>
          </>
        </SolidButton>
      ) : (
        <OutlineButton
          paddings="xs:px-5 px-2"
          className="max-w-44 min-w-36 text-base md:text-lg h-11"
          onClick={onAdd}
        >
          <>
            {isActionPending || isFetching ? (
              <Spinner size={24} color="text-white" />
            ) : (
              <CiHeart size={30} />
            )}
            <span>أعجبني</span>
          </>
        </OutlineButton>
      )}
    </>
  );
};

export default MangaFavoriteButton;
