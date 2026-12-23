'use client';

import FlexContainer from '@/components/ui/containers/FlexContainer';
import { useReader } from '@/context/ReaderProvider.context';
import PagesListGrid from './PagesListGrid';
import NavigatorContainer from './NavigatorContainer';

const PagesListNavigation = () => {
  const { dispatchToggles, readerToggles, readerState } = useReader();
  const { showFooter } = readerToggles;

  return (
    <FlexContainer
      className={`w-full pt-3 transition-[height,background-color] duration-400 ease-out ${showFooter ? 'h-19 bg-black/60' : 'h-8'} fixed bottom-0 z-500 ${readerState.readDirection === 'to-left' ? '' : 'direction-ltr'}`}
      onMouseEnter={() => dispatchToggles({ type: 'open-footer' })}
      onMouseLeave={() => dispatchToggles({ type: 'close-footer' })}
    >
      {showFooter && (
        <NavigatorContainer>
          <PagesListGrid />
        </NavigatorContainer>
      )}
    </FlexContainer>
  );
};

export default PagesListNavigation;
