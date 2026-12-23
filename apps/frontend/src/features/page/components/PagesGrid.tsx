'use client';

import PageImage from './PageImage';
import { useReader } from '@/context/ReaderProvider.context';

const PagesGrid = () => {
  const { readerState } = useReader();

  return (
    <section className="grid grid-flow-row w-full relative gap-3">
      {readerState.pages?.map((page) => (
        <PageImage key={page.id} page={page} />
      ))}
    </section>
  );
};

export default PagesGrid;
