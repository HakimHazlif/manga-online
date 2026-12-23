'use client';

import FlexContainer from '@/components/ui/containers/FlexContainer';
import { useAllMangaChapters } from '@/features/chapter/hooks/useAllMangaChapters.hook';
import { Chapter } from '@/features/chapter/types/chapter';
import { IoMdArrowDropdown } from 'react-icons/io';
import ChapterListItem from '../../chapter/components/ChapterListItem';
import { useParams } from 'next/navigation';
import { useDropdown } from '@/hooks/useDropdown';

const ChaptersNavigations = () => {
  const chapterSlug = useParams().chapterSlug;
  const { chapters } = useAllMangaChapters();

  const { isOpen, dropdownRef, buttonRef, onClose, onToggle } = useDropdown();

  return (
    <FlexContainer>
      {/* {!(isLastPage && !nextSlug) && (
        <ArrowButton handleClick={goToNextPage} padding="p-2">
          <IoIosArrowForward className="text-color-2" size={20} />
        </ArrowButton>
      )} */}

      <div>
        <div className="relative z-1000">
          <label className="hidden text-base font-medium mb-2">
            اختر الفصل
          </label>
          <button
            ref={buttonRef}
            className="text-white bg-black/70 w-20 px-2 py-2 rounded-md font-medium flex items-center justify-between gap-3 cursor-pointer text-nowrap hover:bg-zinc-700/50 duration-200 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
          >
            <span>{chapterSlug}</span>
            <IoMdArrowDropdown
              className={
                isOpen
                  ? 'rotate-180 transform transition-transform duration-200'
                  : 'rotate-0 transform transition-transform duration-200'
              }
            />
          </button>

          {isOpen && chapters?.length && (
            <div ref={dropdownRef}>
              <ul className="absolute z-1000 top-12 left-1/2 -translate-x-1/2 mt-2 bg-black/90 shadow-lg rounded-lg w-20 overflow-y-auto scrollbar-custom-1 max-h-75">
                {chapters?.map((chapter: Chapter) => (
                  <ChapterListItem
                    key={chapter?.id}
                    isCurrentSlug={chapter.slug === chapterSlug}
                    chapter={chapter}
                    handleCloseSelector={onClose}
                  />
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* {!(isFirstPage && !prevSlug) && (
        <ArrowButton handleClick={goToPreviousPage} padding="p-2">
          <IoIosArrowBack className="text-color-2" size={20} />
        </ArrowButton>
      )} */}
    </FlexContainer>
  );
};

export default ChaptersNavigations;
