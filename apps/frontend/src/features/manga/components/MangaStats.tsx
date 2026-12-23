'use client';

import FlexContainer from '@/components/ui/containers/FlexContainer';
import MangaStatUnit from './MangaStatUnit';
import { useMangaStats } from '../hooks/useMangaStats';

const MangaStats = ({ mangaId }: { mangaId: string }) => {
  const { data, isLoading, isError } = useMangaStats(mangaId);

  if (isError || !data) return null;

  const { rating, bookmarksCount, favoritesCount, views } = data;

  return (
    <FlexContainer
      className="xs:text-base text-sm"
      gap="xs:gap-x-6 gap-x-2 gap-y-2"
      jusifyContent="xs:justify-start justify-between"
      flexWrap="flex-wrap"
    >
      <MangaStatUnit.Rating rating={rating} />
      <MangaStatUnit.LikesCount favoritesCount={favoritesCount} />
      <MangaStatUnit.BookmarksCount bookmarksCount={bookmarksCount} />
      <MangaStatUnit.ViewsCount views={views || 0} />
    </FlexContainer>
  );
};

export default MangaStats;
