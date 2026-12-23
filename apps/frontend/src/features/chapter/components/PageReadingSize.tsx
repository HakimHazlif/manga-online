'use client';

import { useReader } from '@/context/ReaderProvider.context';
import { FaMinus, FaPlus } from 'react-icons/fa';

const PageReadingSize = () => {
  const { dispatchReader, readerState } = useReader();

  return (
    <div className="max-[400px]:hidden">
      <p className="mb-2 text-base">حجم الصفحة</p>
      <div className="grid grid-cols-[2rem_1fr_2rem] gap-2">
        <button
          className="p-2 bg-zinc-700/40 hover:bg-zinc-700/70 rounded cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed text-[13px]"
          onClick={() => dispatchReader({ type: 'decrease-fit-size' })}
          disabled={readerState.fitSize <= 1}
        >
          <FaMinus size={10} />
        </button>
        <div className="p-2 w-full rounded bg-zinc-700/40 text-center text-[13px]">
          {readerState.fitSize}
        </div>
        <button
          className="p-2 bg-zinc-700/40 hover:bg-zinc-700/70 rounded cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed text-[13px]"
          onClick={() => dispatchReader({ type: 'increase-fit-size' })}
          disabled={readerState.fitSize >= 5}
        >
          <FaPlus size={10} />
        </button>
      </div>
    </div>
  );
};

export default PageReadingSize;
