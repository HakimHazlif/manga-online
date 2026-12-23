'use client';

import { useReader } from '@/context/ReaderProvider.context';
import { LuArrowLeftFromLine, LuArrowRightFromLine } from 'react-icons/lu';

const ReadingNavigatorDirection = () => {
  const { dispatchReader, readerState } = useReader();
  return (
    <div>
      <p className="mb-2 text-base">اتجاه القراءة</p>
      <button
        className="p-2 w-full rounded bg-zinc-700/40 hover:bg-zinc-700/70 flex gap-2 items-center justify-center text-[13px] cursor-pointer"
        onClick={() => dispatchReader({ type: 'toggle-read-direction' })}
      >
        {readerState.readDirection === 'to-right' && (
          <LuArrowRightFromLine size={25} />
        )}
        <span>
          {readerState.readDirection === 'to-left'
            ? 'من اليمين إلى اليسار'
            : 'من اليسار إلى اليمين'}
        </span>
        {readerState.readDirection === 'to-left' && (
          <LuArrowLeftFromLine size={25} />
        )}
      </button>
    </div>
  );
};

export default ReadingNavigatorDirection;
