'use client';

import { ReactNode } from 'react';
import { LuFilterX } from 'react-icons/lu';

type ListControlsProps = {
  /** Names the search region for screen readers. */
  label: string;
  /** How many filters (and a search) are on; the reset button shows when > 0. */
  activeCount: number;
  onReset: () => void;
  children: ReactNode;
};

/** The frame of the search, filter and sort fields above a dashboard list. */
const ListControls = ({
  label,
  activeCount,
  onReset,
  children,
}: ListControlsProps) => (
  <form
    role="search"
    aria-label={label}
    onSubmit={(event) => event.preventDefault()}
    className="mb-4 rounded-xl border border-color-6/20 bg-surface-2/40 p-3"
  >
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {children}
    </div>

    {activeCount > 0 && (
      <div className="mt-3 flex items-center justify-between gap-3 text-sm">
        <span className="text-color-4" aria-live="polite">
          عدد عوامل التصفية المفعلة: <bdi>{activeCount}</bdi>
        </span>
        <button
          type="button"
          onClick={onReset}
          className="flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-primary-600 hover:bg-primary-500/10 focus-visible:outline-2 focus-visible:outline-primary-400 dark:text-primary-200"
        >
          <LuFilterX aria-hidden="true" />
          إعادة التعيين
        </button>
      </div>
    )}
  </form>
);

export default ListControls;
