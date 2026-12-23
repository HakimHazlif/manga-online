import { Manga } from '@/features/manga/types/manga';
import Image from 'next/image';
import Link from 'next/link';
import Heading from '@/components/ui/headings/Heading';
import MangaCategories from '@/features/manga/components/MangaCategories';
import Text from '@/components/ui/text/Text';
import { getCoverUrlFormat } from '@/features/manga/utils/getCoverUrlFormat';
import { goToDedicatedRouteViaMangaSlug } from '@/config/route';

const HeroCarouselSlide = ({ currentItem }: { currentItem: Manga }) => {
  const { slug, name, otherNames, categories, summary } = currentItem;
  const mangaLink = goToDedicatedRouteViaMangaSlug(slug, 'chapters');

  return (
    <div>
      <div className="flex xs:flex-row flex-col items-start gap-5 xs:justify-between justify-start w-full transform transition-all duration-700 ease-out">
        <Link
          href={mangaLink}
          className="relative md:w-59 md:h-80 sm:w-[206.5px] sm:h-70 w-[162.25px] h-55 rounded-md overflow-hidden"
        >
          <Image
            src={getCoverUrlFormat(slug)}
            alt={`${name} cover`}
            fill
            className="object-cover rounded-md"
          />
        </Link>
        <div className="flex-1">
          <Heading.SecondLevel
            fontSize="text-2xl md:text-3xl lg:text-4xl"
            className="mb-2"
          >
            <Link href={mangaLink} data-testid="heading-title">
              {name}
            </Link>
          </Heading.SecondLevel>
          <Text color="text-color-3 dark:text-shadow-lg" className="pb-4">
            {otherNames}
          </Text>

          {categories && <MangaCategories categories={categories} />}

          <Text
            fontSize="text-sm md:text-base"
            color="text-color-1"
            className="font-medium mb-8 text-shadow-xl max-sm:hidden max-xs:block"
          >
            {summary}
          </Text>
        </div>
      </div>

      <Text
        fontSize="text-sm md:text-base"
        color="text-color-1"
        className="font-medium my-4 text-shadow-xl sm:hidden max-xs:hidden"
      >
        {summary}
      </Text>
    </div>
  );
};

export default HeroCarouselSlide;
