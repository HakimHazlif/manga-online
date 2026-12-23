'use client';

import { BookmarkStatus } from '@/features/bookmark/enums/bookmarkStatus';
import { useDropdown } from '@/hooks/useDropdown';
import { ErrorMessage } from 'formik';
import { KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import { IoMdArrowDropdown } from 'react-icons/io';

type SelectorProps<T> = {
  label: string;
  selectedValue: T;
  setSelectedValue: (value: T) => void;
  options: {
    label: string | number;
    value: T;
  }[];
  hideLabel?: boolean;
  /** Shown on the button when no option matches `selectedValue`. */
  placeholder?: string;
  disabled?: boolean;
  /** A short sentence shown under the selector. */
  note?: string;
  noteTone?: 'muted' | 'error';
  /** Formik field whose error is shown. Only usable inside a Formik form. */
  errorName?: string;
  className?: string;
  labelClassName?: string;
};

const Selector = <T extends string | number | BookmarkStatus>({
  label,
  selectedValue,
  setSelectedValue,
  options,
  hideLabel = false,
  placeholder,
  disabled = false,
  note,
  noteTone = 'muted',
  errorName,
  className = 'mb-4',
  labelClassName = 'text-base font-medium mb-2',
}: SelectorProps<T>) => {
  const { isOpen, dropdownRef, buttonRef, onClose, onToggle } = useDropdown();
  const [activeIndex, setActiveIndex] = useState(0);
  const activeRef = useRef<HTMLLIElement>(null);
  const id = useId();
  const labelId = `${id}-label`;
  const listId = `${id}-list`;
  const noteId = `${id}-note`;

  const selectedIndex = options.findIndex((op) => op.value === selectedValue);
  const isExpanded = isOpen && !disabled;

  useEffect(() => {
    // `scrollIntoView` is missing in some environments, such as jsdom.
    activeRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [activeIndex, isExpanded]);

  const open = () => {
    setActiveIndex(Math.max(selectedIndex, 0));
    onToggle();
  };

  const select = (value: T) => {
    setSelectedValue(value);
    onClose();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!isExpanded) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        open();
      }
      return;
    }

    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(activeIndex + 1, last),
      ArrowUp: Math.max(activeIndex - 1, 0),
      Home: 0,
      End: last,
    };

    if (e.key in moves) {
      e.preventDefault();
      setActiveIndex(moves[e.key]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const active = options[activeIndex];
      if (active) select(active.value);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      // Close only the list, not a dialog around it.
      e.stopPropagation();
      onClose();
    } else if (e.key === 'Tab') {
      onClose();
    }
  };

  return (
    <div className={className}>
      <label
        id={labelId}
        htmlFor={id}
        className={`${hideLabel ? 'sr-only' : 'block'} ${labelClassName}`}
      >
        {label}
      </label>

      <div className="relative">
        <button
          ref={buttonRef}
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={isExpanded}
          aria-controls={isExpanded ? listId : undefined}
          aria-activedescendant={
            isExpanded ? `${listId}-${activeIndex}` : undefined
          }
          aria-describedby={note ? noteId : undefined}
          disabled={disabled}
          className="text-color-1 bg-surface-3 border border-color-5 w-full px-2 py-2.5 rounded-md font-medium flex items-center justify-between gap-3 cursor-pointer text-nowrap disabled:cursor-not-allowed disabled:opacity-60"
          onClick={(e) => {
            e.stopPropagation();
            if (isOpen) onClose();
            else open();
          }}
          onKeyDown={onKeyDown}
          onBlur={onClose}
        >
          <span>{options[selectedIndex]?.label ?? placeholder}</span>
          <IoMdArrowDropdown aria-hidden="true" />
        </button>

        {isExpanded && (
          // Keeps focus on the button while the list is clicked or scrolled.
          <div ref={dropdownRef} onMouseDown={(e) => e.preventDefault()}>
            <ul
              id={listId}
              role="listbox"
              aria-labelledby={labelId}
              className="absolute w-full z-20 top-full right-0 mt-2 bg-surface-3 border border-color-5 shadow-lg rounded-lg min-w-28 overflow-auto scrollbar-custom max-h-75"
            >
              {options.map((op, index) => (
                <li
                  key={op.value}
                  ref={index === activeIndex ? activeRef : undefined}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === selectedIndex}
                  className={`px-4 py-2 cursor-pointer text-color-1 ${
                    index === activeIndex ? 'bg-surface-hover' : ''
                  }`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => select(op.value)}
                >
                  {op.label}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {note && (
        <p
          id={noteId}
          className={`mt-1 text-sm ${
            noteTone === 'error' ? 'text-red-600' : 'text-color-4'
          }`}
        >
          {note}
        </p>
      )}

      {errorName && (
        <ErrorMessage
          name={errorName}
          component="p"
          className="mt-1 text-sm text-red-600"
        />
      )}
    </div>
  );
};

export default Selector;
