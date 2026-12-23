import { useReader } from '@/context/ReaderProvider.context';

const HorizontalPagesNavigation = () => {
  const { readerState, goToNextPage, goToPreviousPage } = useReader();
  const { isLastPage, isFirstPage, pageSlugs, readDirection } = readerState;
  const { nextSlug, prevSlug } = pageSlugs;

  return (
    <>
      {!(isLastPage && !nextSlug) && (
        <button
          onClick={goToNextPage}
          className={`absolute h-full w-1/3 z-[100] top-0 ${readDirection === 'to-left' ? 'left-0' : 'right-0'} 
      `}
        ></button>
      )}
      {!(isFirstPage && !prevSlug) && (
        <button
          onClick={goToPreviousPage}
          className={`absolute h-full w-1/3 z-[100] top-0 ${readDirection === 'to-left' ? 'right-0' : 'left-0'}  
      `}
        ></button>
      )}
    </>
  );
};

export default HorizontalPagesNavigation;
