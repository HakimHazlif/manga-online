import { Manga } from '@/features/manga/types/manga';
import DotButton from '../../ui/buttons/DotButton';
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';
import ArrowButton from '../../ui/buttons/ArrowButton';

const HeroPagination = ({
  manga,
  goToPrevious,
  goToNext,
  goToSlide,
  currentInext,
}: {
  manga: Manga[];
  goToPrevious: () => void;
  goToNext: () => void;
  goToSlide: (index: number) => void;
  currentInext: number;
}) => {
  return (
    <div className="flex items-center justify-between max-sm:px-4 max-xs:px-0 gap-1">
      <div className="xs:hidden inline-block">
        <ArrowButton handleClick={goToPrevious} padding="p-2">
          <IoIosArrowForward className="text-color-2 text-lg" />
        </ArrowButton>
      </div>

      <div className="flex xs:space-x-3 space-x-1.5">
        {manga.map((man, i) => (
          <DotButton
            key={man.id}
            handleClick={() => goToSlide(i)}
            arrayIndex={i}
            currentIndex={currentInext}
          />
        ))}
      </div>

      <div className="xs:hidden inline-block">
        <ArrowButton handleClick={goToNext} padding="p-2">
          <IoIosArrowBack className="text-color-2 text-lg" />
        </ArrowButton>
      </div>

      <div className="flex space-x-3 max-xs:hidden">
        <ArrowButton handleClick={goToPrevious} padding="sm:p-3 p-2">
          <IoIosArrowForward className="text-color-2 md:text-2xl sm:text-xl text-lg" />
        </ArrowButton>
        <ArrowButton handleClick={goToNext} padding="sm:p-3 p-2">
          <IoIosArrowBack className="text-color-2 md:text-2xl sm:text-xl text-lg" />
        </ArrowButton>
      </div>
    </div>
  );
};

export default HeroPagination;
