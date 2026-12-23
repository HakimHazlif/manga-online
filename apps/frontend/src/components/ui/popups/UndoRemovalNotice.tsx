'use client';

import Spinner from '@/components/ui/loading/Spinner';
import { useEffect, useState } from 'react';
import { LuUndo2 } from 'react-icons/lu';

type UndoRemovalNoticeProps = {
  itemName: string;
  listName: string;
  /** When the removal was saved (ms). The wait is counted from it. */
  removedAt: number;
  durationMs: number;
  isPending: boolean;
  onUndo: () => void;
  /** Must keep the same identity between renders, or the wait restarts. */
  onExpire: () => void;
};

const UndoRemovalNotice = ({
  itemName,
  listName,
  removedAt,
  durationMs,
  isPending,
  onUndo,
  onExpire,
}: UndoRemovalNoticeProps) => {
  const [secondsLeft, setSecondsLeft] = useState(Math.ceil(durationMs / 1000));

  useEffect(() => {
    const endsAt = removedAt + durationMs;
    const expire = setTimeout(onExpire, Math.max(endsAt - Date.now(), 0));
    const tick = setInterval(
      () =>
        setSecondsLeft(Math.max(Math.ceil((endsAt - Date.now()) / 1000), 0)),
      1000,
    );

    return () => {
      clearTimeout(expire);
      clearInterval(tick);
    };
  }, [removedAt, durationMs, onExpire]);

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center">
      <div className="pointer-events-auto relative w-full max-w-md overflow-hidden rounded-xl border border-color-6/30 bg-surface-1 shadow-xl">
        <div className="flex items-center gap-3 p-3">
          <p role="status" className="min-w-0 flex-1 text-sm">
            أزيلت <bdi className="font-semibold">{itemName}</bdi> من {listName}
          </p>
          <span
            aria-hidden="true"
            className="w-8 shrink-0 text-center text-sm tabular-nums text-color-4"
          >
            {secondsLeft}
          </span>
          <button
            type="button"
            onClick={onUndo}
            aria-label={`تراجع عن إزالة ${itemName}`}
            disabled={isPending}
            className="flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-primary-500 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 disabled:cursor-wait"
          >
            {isPending ? (
              <Spinner size={16} color="" />
            ) : (
              <LuUndo2 aria-hidden="true" />
            )}
            تراجع
          </button>
        </div>
        <div
          aria-hidden="true"
          className="h-1 origin-right bg-primary-500 motion-reduce:hidden"
          style={{ animation: `countdown ${durationMs}ms linear forwards` }}
        />
      </div>
    </div>
  );
};

export default UndoRemovalNotice;
