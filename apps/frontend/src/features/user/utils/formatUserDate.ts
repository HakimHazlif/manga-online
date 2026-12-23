import { LOCALE } from '@/lib/number.helpers';

export const INVALID_DATE_PLACEHOLDER = '—';

/** A readable date for the users table; never "Invalid Date". */
export const formatUserDate = (value: string | null | undefined): string => {
  if (!value) return INVALID_DATE_PLACEHOLDER;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return INVALID_DATE_PLACEHOLDER;

  return date.toLocaleDateString(LOCALE, { dateStyle: 'medium' });
};
