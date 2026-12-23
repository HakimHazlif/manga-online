'use client';

import { useEffect, useRef, useState } from 'react';

export const CLASS_STYLE =
  'w-full rounded-lg border border-color-6/30 bg-surface-2 px-3 text-sm text-color-1 placeholder:text-color-5 focus-visible:outline-2 focus-visible:outline-primary-400 disabled:cursor-not-allowed disabled:opacity-50';

export const FIELD_CLASS = CLASS_STYLE + ' py-2';

export const SELECT_CLASS = CLASS_STYLE + ' py-1';

type DebouncedInputProps = {
  id: string;
  label: string;
  /** The committed value (from the URL). */
  value: string;
  onCommit: (value: string) => void;
  type?: 'text' | 'search';
  inputMode?: 'text' | 'numeric' | 'decimal';
  placeholder?: string;
  disabled?: boolean;
  delay?: number;
};

/**
 * A text field that reports its value once typing pauses, so a list is not
 * requested on every key. It follows `value` when something else changes it
 * (the reset button, the back button).
 */
const DebouncedInput = ({
  id,
  label,
  value,
  onCommit,
  type = 'text',
  inputMode,
  placeholder,
  disabled,
  delay = 400,
}: DebouncedInputProps) => {
  const [text, setText] = useState(value);
  const committed = useRef(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (value !== committed.current) {
      committed.current = value;
      setText(value);
    }
  }, [value]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleChange = (next: string) => {
    setText(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      committed.current = next;
      onCommit(next);
    }, delay);
  };

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-xs text-color-4">
        {label}
      </label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        value={text}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(event) => handleChange(event.target.value)}
        className={FIELD_CLASS}
      />
    </div>
  );
};

export default DebouncedInput;
