'use client';

import { SELECT_CLASS } from './DebouncedInput';

export type SelectOption = { value: string; label: string };

type SelectFieldProps = {
  id: string;
  label: string;
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  /** The empty option, which means "no filter". */
  allLabel?: string;
  disabled?: boolean;
};

const SelectField = ({
  id,
  label,
  value,
  options,
  onChange,
  allLabel = 'الكل',
  disabled,
}: SelectFieldProps) => (
  <div className="min-w-0">
    <label htmlFor={id} className="mb-1 block text-xs text-color-4">
      {label}
    </label>
    <select
      id={id}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      className={SELECT_CLASS}
    >
      <option value="">{allLabel}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

export default SelectField;
