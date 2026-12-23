'use client';

import { useReader } from '@/context/ReaderProvider.context';
import { LuGalleryHorizontal, LuGalleryVertical } from 'react-icons/lu';

const ReadingShowDirection = () => {
  const { dispatchReader, readerState } = useReader();
  return (
    <div>
      <p className="mb-2 text-base">طريقة العرض</p>
      <button
        className="px-4 py-2 w-full bg-zinc-700/40 hover:bg-zinc-700/70 duration-200 transition-colors rounded-lg flex gap-2 items-center justify-center cursor-pointer text-[13px]"
        onClick={() => dispatchReader({ type: 'toggle-view-mode' })}
      >
        {readerState.viewMode === 'horizontal' ? (
          <LuGalleryHorizontal size={22} />
        ) : (
          <LuGalleryVertical size={22} />
        )}{' '}
        <span>{readerState.viewMode === 'horizontal' ? 'أفقي' : 'عمودي'}</span>
      </button>
    </div>
  );
};

export default ReadingShowDirection;
