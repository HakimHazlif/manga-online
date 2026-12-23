'use client';

import FlexContainer from '@/components/ui/containers/FlexContainer';
import { useReader } from '@/context/ReaderProvider.context';
import { PageTypes } from '@/features/chapter/types/chapter';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import HorizontalPagesNavigation from './HorizontalPagesNavigation';
import { getPageImageURL } from '../utils/getPageImageUrl';

const fitSizeMap: Record<number, string> = {
  1: '24rem',
  2: '32rem',
  3: '38rem',
  4: '48rem',
  5: '60rem',
};

const PageImage = ({
  page,
  // pageRef = undefined,
}: {
  page: PageTypes;
  // pageRef?: (el: HTMLDivElement | null) => void;
}) => {
  const [imageError, setImageError] = useState<boolean>(false);
  const { readerState } = useReader();
  const { viewMode, currentPage, fitSize } = readerState;
  const { slug, chapterSlug } = useParams();

  const pageRef = useRef<HTMLDivElement>(null);

  const { image, slug: pageSlug } = page;

  const chapterPageImageUrl = getPageImageURL(
    slug as string,
    chapterSlug as string,
    image,
  );

  useEffect(() => {
    if (viewMode === 'horizontal') return;

    if (currentPage?.slug === pageSlug) {
      pageRef.current?.scrollIntoView({
        behavior: 'instant',
        block: 'start',
      });
    }
  }, [pageSlug, currentPage?.slug, viewMode]);

  if (imageError) return null;

  return (
    <FlexContainer
      className="relative w-full overflow-auto"
      data-page={pageSlug}
      ref={pageRef}
    >
      <img
        src={chapterPageImageUrl}
        alt={`${slug}: ${pageSlug}`}
        className="block m-auto z-50"
        style={{
          width: fitSizeMap[fitSize],
          height: 'auto',
        }}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
          setImageError(true);
        }}
      />
      {readerState.viewMode === 'horizontal' && <HorizontalPagesNavigation />}

      {/* <ImageAura imageUrl={chapterPageImageUrl} /> */}
    </FlexContainer>
  );
};

export default PageImage;
