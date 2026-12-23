/** Smallest search text the backend accepts (`SearchQuery`). */
export const MIN_SEARCH_LENGTH = 2;

export type QueryValue = string | number | undefined | null;

/** `a=1&b=x`; empty, `undefined` and `null` values are left out. */
export const toQueryString = (params: Record<string, QueryValue>): string => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    query.set(key, String(value));
  });

  return query.toString();
};

type ParamReader = { get: (key: string) => string | null };

/** The text of a URL param, trimmed; `''` when it is missing. */
export const readText = (reader: ParamReader, key: string): string =>
  reader.get(key)?.trim() ?? '';

/** The URL param when it is one of `allowed`, otherwise `fallback`. */
export const readOneOf = <T extends string>(
  reader: ParamReader,
  key: string,
  allowed: readonly T[],
  fallback: T,
): T => {
  const value = reader.get(key);

  return allowed.find((option) => option === value) ?? fallback;
};

/** The URL param when it matches `pattern`, otherwise `''`. */
export const readMatching = (
  reader: ParamReader,
  key: string,
  pattern: RegExp,
): string => {
  const value = readText(reader, key);

  return pattern.test(value) ? value : '';
};

/** A page number of 1 or more. */
export const readPage = (reader: ParamReader): number => {
  const page = Number(reader.get('page'));

  return Number.isInteger(page) && page >= 1 ? page : 1;
};

/** The search text, or `''` while it is too short for the backend. */
export const toSearchQuery = (search: string): string => {
  const text = search.trim();

  return text.length >= MIN_SEARCH_LENGTH ? text : '';
};
