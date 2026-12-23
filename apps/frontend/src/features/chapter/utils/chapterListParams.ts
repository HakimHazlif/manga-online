import {
  readMatching,
  readOneOf,
  readPage,
  readText,
  toQueryString,
  toSearchQuery,
} from '@/features/dashboard/utils/listParams';

export const CHAPTER_SORT_OPTIONS = [
  { value: 'createdAt', label: 'تاريخ الإضافة' },
  { value: 'number', label: 'رقم الفصل' },
  { value: 'views', label: 'المشاهدات' },
] as const;

export type ChapterSortKey = (typeof CHAPTER_SORT_OPTIONS)[number]['value'];

const SORT_KEYS = CHAPTER_SORT_OPTIONS.map(({ value }) => value);
const SORT_ORDERS = ['ASC', 'DESC'] as const;
const MINE_VALUES = ['', 'true', 'false'] as const;

/** The URL params the chapter list owns (everything but `page`). */
export const CHAPTER_PARAM_KEYS = [
  'search',
  'number',
  'volume',
  'mangaName',
  'username',
  'mine',
  'sortBy',
  'sortOrder',
] as const;

export type ChapterListParams = {
  page: number;
  /** Name or slug. */
  search: string;
  /** Works without a volume. */
  number: string;
  /** Optional. */
  volume: string;
  /** A part of the manga's name. Not used inside one manga's page. */
  mangaName: string;
  /** The creator. Only offered to users who may manage any chapter. */
  username: string;
  /** `''` all, `'true'` the user's own, `'false'` the others'. */
  mine: '' | 'true' | 'false';
  sortBy: ChapterSortKey;
  sortOrder: 'ASC' | 'DESC';
};

const CHAPTER_NUMBER = /^\d+(\.\d+)?$/;
const VOLUME = /^\d+$/;

/** Reads the list state from the URL; anything unknown falls back to a default. */
export const parseChapterListParams = (reader: {
  get: (key: string) => string | null;
}): ChapterListParams => ({
  page: readPage(reader),
  search: readText(reader, 'search'),
  number: readMatching(reader, 'number', CHAPTER_NUMBER),
  volume: readMatching(reader, 'volume', VOLUME),
  mangaName: readText(reader, 'mangaName'),
  username: readText(reader, 'username'),
  mine: readOneOf(reader, 'mine', MINE_VALUES, ''),
  sortBy: readOneOf(reader, 'sortBy', SORT_KEYS, 'createdAt'),
  sortOrder: readOneOf(reader, 'sortOrder', SORT_ORDERS, 'DESC'),
});

/**
 * The query string of the chapter lists. `mine` already replaces the creator
 * on the backend, so the username is not sent together with it.
 */
export const toChapterListQuery = (params: ChapterListParams): string =>
  toQueryString({
    page: params.page,
    search: toSearchQuery(params.search),
    number: params.number,
    volume: params.volume,
    mangaName: params.mangaName,
    username: params.mine ? '' : params.username,
    mine: params.mine,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
  });

/** How many filters are on: the sorting is not one of them. */
export const countActiveChapterFilters = (params: ChapterListParams): number =>
  [
    toSearchQuery(params.search),
    params.number,
    params.volume,
    params.mangaName,
    params.username,
    params.mine,
  ].filter(Boolean).length;
