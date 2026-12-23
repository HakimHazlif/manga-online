'use client';

import FlexContainer from '@/components/ui/containers/FlexContainer';
import { ReactNode } from 'react';
import { BsBookmarkCheckFill } from 'react-icons/bs';
import { FaHeart, FaRegEye } from 'react-icons/fa';
import { FaStar } from 'react-icons/fa6';
import { trimRatingDecimals } from '@/features/rating/types/utils/trimRatingDecimals';
import { formatMangaStat } from '../utils/formatMangaStat';
import { MangaRating } from '@manga-online/contracts';

// TODO: remove useFavoriteCountForManga, useMangaBookmark, useBookmarkCountForManga if you don't need them anymore

type StatUnitProps = {
  iconSize?: number;
  fontSize?: string;
};

const MangaStatUnit = ({
  children,
  fontSize = 'text-base',
}: {
  children: ReactNode;
  fontSize?: string;
}) => {
  return (
    <FlexContainer jusifyContent="" className={`${fontSize} text-color-4`}>
      {children}
    </FlexContainer>
  );
};

const ViewsCount = ({
  views = 0,
  iconSize = 20,
  fontSize = 'text-base',
}: StatUnitProps & { views: number }) => {
  return (
    <MangaStatUnit fontSize={fontSize}>
      <FaRegEye size={iconSize} className="text-cyan-400 fill-current" />
      <span>{formatMangaStat(views)}</span>
    </MangaStatUnit>
  );
};

const BookmarksCount = ({
  bookmarksCount = 0,
  iconSize = 18,
  fontSize = 'text-base',
}: StatUnitProps & { bookmarksCount: number }) => {
  return (
    <MangaStatUnit fontSize={fontSize}>
      <BsBookmarkCheckFill size={iconSize} className="text-amber-500" />
      <span>{formatMangaStat(bookmarksCount)}</span>
    </MangaStatUnit>
  );
};

const LikesCount = ({
  favoritesCount = 0,
  iconSize = 20,
  fontSize = 'text-base',
}: StatUnitProps & { favoritesCount: number }) => {
  return (
    <MangaStatUnit fontSize={fontSize}>
      <FaHeart size={iconSize} className=" text-red-600 fill-current" />
      <span>{formatMangaStat(favoritesCount)}</span>
    </MangaStatUnit>
  );
};

const Rating = ({
  rating = { ratingScore: 0, ratingsCount: 0 },
  iconSize = 22,
  onlyScore = false,
  fontSize = 'text-base',
}: StatUnitProps & {
  rating: MangaRating;
  onlyScore?: boolean;
}) => {
  return (
    <MangaStatUnit fontSize={fontSize}>
      <FaStar size={iconSize} className="text-yellow-400 fill-current" />
      <span>{trimRatingDecimals(rating.ratingScore || 0)}</span>
      {!onlyScore && (
        <span className="text-shadow-xl">
          ({formatMangaStat(rating.ratingsCount || 0)})
        </span>
      )}
    </MangaStatUnit>
  );
};

ViewsCount.displayName = 'ViewsCount';
BookmarksCount.displayName = 'BookmarksCount';
LikesCount.displayName = 'LikesCount';
Rating.displayName = 'Rating';

MangaStatUnit.ViewsCount = ViewsCount;
MangaStatUnit.BookmarksCount = BookmarksCount;
MangaStatUnit.LikesCount = LikesCount;
MangaStatUnit.Rating = Rating;

export default MangaStatUnit;
