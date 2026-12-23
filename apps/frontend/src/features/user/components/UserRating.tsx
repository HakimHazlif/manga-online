'use client';

import Backdrop from '@/components/ui/containers/Backdrop';
import Heading from '@/components/ui/headings/Heading';
import Rating from '@/components/ui/rating/Rating';
import RatingPopup from '../../rating/components/RatingPopup';
import FlexContainer from '@/components/ui/containers/FlexContainer';
import { useResizeStars } from '@/hooks/useResizeStars';
import { usePopup } from '@/hooks/usePopup';
import { trimRatingDecimals } from '@/features/rating/types/utils/trimRatingDecimals';
import { useMangaRating } from '@/features/rating/hooks/useMangaRating.hook';

const UserRating = ({ mangaId }: { mangaId: string }) => {
  const { isOpen, onClose, onToggle } = usePopup();

  const { isLoading, isRated, score, setScore } = useMangaRating(mangaId);

  const starSize = useResizeStars([20, 18, 18]);

  return (
    <FlexContainer
      direction="xs:flex-col flex-row"
      gap="gap-2"
      jusifyContent="xs:justify-center justify-start"
    >
      <Heading.FourthLevel
        fontSize="md:text-base text-sm"
        className="text-center"
      >
        {isLoading
          ? 'جارٍ التحميل...'
          : isRated
            ? `تقييمي (${trimRatingDecimals(score)})`
            : 'أضف تقييمك'}
      </Heading.FourthLevel>

      <button
        className="direction-ltr cursor-pointer"
        onClick={onToggle}
        disabled={isLoading}
      >
        <Rating
          value={score}
          precision={0.5}
          onChange={setScore}
          size={starSize}
          readOnly
        />
      </button>

      {isOpen && (
        <Backdrop onClose={onClose}>
          <RatingPopup mangaId={mangaId} onClose={onClose} />
        </Backdrop>
      )}
    </FlexContainer>
  );
};

export default UserRating;
