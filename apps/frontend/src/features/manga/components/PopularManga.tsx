'use client';

import { Manga } from '@/features/manga/types/manga';
import { useState } from 'react';
import HeaderCover from '../../../components/layout/hero/HeaderCover';
import HeroPagination from '../../../components/layout/hero/HeroPagination';
import HeroCarouselSlide from '../../../components/layout/hero/HeroCarouselSlide';
import { notFound } from 'next/navigation';

const PopularManga = ({ manga }: { manga: Manga[] }) => {
  const [currentInext, setCurrentIndex] = useState<number>(0);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? manga.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % manga.length);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const currentItem: Manga = manga[currentInext];

  if (!currentItem) return notFound();

  return (
    <div>
      <HeaderCover
        backdrop={currentItem.slug}
        alt={`${currentItem.name} cover`}
        height="h-[550px]"
      />

      <div className="relative w-full overflow-hidden">
        <div className="relative z-10 flex flex-col items-right h-full text-color-1">
          <HeroCarouselSlide currentItem={currentItem} />
        </div>

        <div className="abosulte bottom-8 z-20">
          <HeroPagination
            manga={manga}
            goToPrevious={goToPrevious}
            goToNext={goToNext}
            goToSlide={goToSlide}
            currentInext={currentInext}
          />
        </div>
      </div>
    </div>
  );
};

export default PopularManga;
