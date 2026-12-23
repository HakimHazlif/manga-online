'use client';

import { useReader } from '@/context/ReaderProvider.context';

const ViewModeToggle = () => {
  const { readerState, dispatchReader } = useReader();

  return (
    <div className="flex flex-col gap-1 items-center ">
      <button
        className="cursor-pointer w-32 h-8 bg-primary-100/20 border border-primary-600 rounded-full relative overflow-hidden"
        onClick={() => dispatchReader({ type: 'toggle-view-mode' })}
      >
        <div
          className={`bg-primary-500 h-7 w-17 rounded-full transition-[left] duration-150 ease-in absolute -translate-y-1/2 top-1/2 flex justify-center items-center ${readerState.viewMode === 'horizontal' ? 'left-px' : 'left-14.25'}`}
        >
          <p className="text-xs text-nowrap">
            قراءة{' '}
            <span className="w-3/4">
              {readerState.viewMode === 'horizontal' ? 'أفقية' : 'عمودية'}
            </span>
          </p>
        </div>
      </button>
    </div>
  );
};

export default ViewModeToggle;
