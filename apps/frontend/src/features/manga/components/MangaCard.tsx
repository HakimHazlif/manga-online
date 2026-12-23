import { Manga } from '@/features/manga/types/manga';
import Image from 'next/image';
import Heading from '@/components/ui/headings/Heading';
import FlexContainer from '@/components/ui/containers/FlexContainer';
import MangaStatUnit from './MangaStatUnit';
import Link from 'next/link';
import { getCoverUrlFormat } from '../utils/getCoverUrlFormat';

const MangaCard = ({ manga }: { manga: Manga }) => {
  const {
    name,
    releaseDate,
    slug,
    id,
    rating,
    bookmarksCount,
    favoritesCount,
  } = manga;

  const mangaLink = `/manga/${slug}/sub/chapters?mangaId=${id}`;

  return (
    <div className="md:w-52 sm:w-48 w-44">
      <Link href={mangaLink}>
        <div
          className="
      relative md:w-52 md:h-72 sm:w-48 sm:h-64 w-44 h-60 overflow-hidden rounded-md"
        >
          <Image
            src={getCoverUrlFormat(slug)}
            alt={`${name} cover`}
            fill
            className="object-cover"
          />
        </div>
      </Link>
      <div className="direction-ltr my-1">
        <Heading.ThirdLevel
          fontSize="text-base"
          fontWidth=""
          letterSpacing="leading-tight"
          lineHeight=""
        >
          <Link href={mangaLink}>{name}</Link>{' '}
          <span className="text-color-5 text-sm">({releaseDate})</span>
        </Heading.ThirdLevel>
      </div>
      <FlexContainer jusifyContent="justify-between">
        {/* DOTO: solve this conflict */}
        <MangaStatUnit.Rating
          rating={rating}
          onlyScore
          iconSize={17}
          fontSize="text-base"
        />
        <MangaStatUnit.BookmarksCount
          bookmarksCount={bookmarksCount || 0}
          iconSize={15}
          fontSize="text-base"
        />
        <MangaStatUnit.LikesCount
          favoritesCount={favoritesCount || 0}
          iconSize={15}
          fontSize="text-base"
        />
      </FlexContainer>
    </div>
  );
};

export default MangaCard;
