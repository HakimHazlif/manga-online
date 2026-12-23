'use client';

import { useReader } from '@/context/ReaderProvider.context';
import { useCallback, useEffect, useRef, useState } from 'react';
import PageListItem from './PageListItem';

const PagesListGrid = () => {
  const { readerState, readerToggles } = useReader();
  const { showFooter } = readerToggles;
  const { pages, currentPage, readDirection } = readerState;
  const [showLeftFade, setShowLeftFade] = useState(true);
  const [showRightFade, setShowRightFade] = useState(true);

  const containerRef = useRef<HTMLUListElement | null>(null);

  const updateScrollState = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const isAtRight =
      readDirection === 'to-left'
        ? container.scrollLeft >= 0
        : Math.abs(container.scrollLeft) + container.offsetWidth + 1 >=
          container.scrollWidth;
    const isAtLeft =
      readDirection === 'to-left'
        ? Math.abs(container.scrollLeft) + container.offsetWidth + 1 >=
          container.scrollWidth
        : container.scrollLeft <= 0;

    setShowLeftFade(!isAtLeft);
    setShowRightFade(!isAtRight);
  }, [readDirection]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    updateScrollState();

    container.addEventListener('scroll', updateScrollState);

    return () => container.removeEventListener('scroll', updateScrollState);
  }, [updateScrollState, showFooter]);

  return (
    <ul
      className={`grid gap-2 grid-flow-col overflow-x-auto scrollbar-custom-1 scroll-smooth w-full mask-shadow py-1 px-2 ${
        showLeftFade && showRightFade
          ? 'edge-masking'
          : showLeftFade
            ? 'left-masking'
            : showRightFade
              ? 'right-masking'
              : ''
      }`}
      ref={containerRef}
    >
      {pages.map((p) => (
        <PageListItem
          key={p.id}
          page={p}
          isCurrentPage={p.slug === currentPage?.slug}
        />
      ))}
    </ul>
  );
};

export default PagesListGrid;
