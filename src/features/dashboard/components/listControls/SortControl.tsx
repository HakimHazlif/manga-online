'use client';

import { LuArrowDownWideNarrow, LuArrowUpNarrowWide } from 'react-icons/lu';
import { SELECT_CLASS } from './DebouncedInput';

export type SortOrder = 'ASC' | 'DESC';

type SortControlProps<K extends string> = {
  id: string;
  options: readonly { value: K; label: string }[];
  sortBy: K;
  sortOrder: SortOrder;
  onChange: (sortBy: K, sortOrder: SortOrder) => void;
};

/** Which field to sort by, and the direction. */
const SortControl = <K extends string>({
  id,
  options,
  sortBy,
  sortOrder,
  onChange,
}: SortControlProps<K>) => {
  const isDescending = sortOrder === 'DESC';
  const Icon = isDescending ? LuArrowDownWideNarrow : LuArrowUpNarrowWide;

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-xs text-color-4">
        ترتيب حسب
      </label>
      <div className="flex gap-2">
        <select
          id={id}
          value={sortBy}
          onChange={(event) => onChange(event.target.value as K, sortOrder)}
          className={SELECT_CLASS}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => onChange(sortBy, isDescending ? 'ASC' : 'DESC')}
          aria-label={isDescending ? 'ترتيب تنازلي' : 'ترتيب تصاعدي'}
          title={isDescending ? 'تنازلي' : 'تصاعدي'}
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-color-6/30 bg-surface-2 text-color-3 transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-primary-400"
        >
          <Icon size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default SortControl;
