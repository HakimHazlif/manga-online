import {
  readMatching,
  readOneOf,
  readPage,
  readText,
  toQueryString,
  toSearchQuery,
} from '@/features/dashboard/utils/listParams';

export const MANGA_SORT_OPTIONS = [
  { value: 'createdAt', label: 'تاريخ الإضافة' },
  { value: 'views', label: 'المشاهدات' },
  { value: 'releaseDate', label: 'سنة الإصدار' },
] as const;

export type MangaSortKey = (typeof MANGA_SORT_OPTIONS)[number]['value'];

const SORT_KEYS = MANGA_SORT_OPTIONS.map(({ value }) => value);
const SORT_ORDERS = ['ASC', 'DESC'] as const;

/** The URL params the manga list owns (everything but `page`). */
export const MANGA_PARAM_KEYS = [
  'search',
  'statusId',
  'typeId',
  'author',
  'artist',
  'username',
  'sortBy',
  'sortOrder',
] as const;

export type MangaListParams = {
  page: number;
  /** Name, slug or other names. */
  search: string;
  statusId: string;
  typeId: string;
  author: string;
  artist: string;
  /** The creator. Only offered to users who may manage any manga. */
  username: string;
  sortBy: MangaSortKey;
  sortOrder: 'ASC' | 'DESC';
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Reads the list state from the URL; anything unknown falls back to a default. */
export const parseMangaListParams = (reader: {
  get: (key: string) => string | null;
}): MangaListParams => ({
  page: readPage(reader),
  search: readText(reader, 'search'),
  statusId: readMatching(reader, 'statusId', UUID),
  typeId: readMatching(reader, 'typeId', UUID),
  author: readText(reader, 'author'),
  artist: readText(reader, 'artist'),
  username: readText(reader, 'username'),
  sortBy: readOneOf(reader, 'sortBy', SORT_KEYS, 'createdAt'),
  sortOrder: readOneOf(reader, 'sortOrder', SORT_ORDERS, 'DESC'),
});

/** The query string of `GET /manga/mine`. */
export const toMangaListQuery = (params: MangaListParams): string =>
  toQueryString({
    page: params.page,
    search: toSearchQuery(params.search),
    statusId: params.statusId,
    typeId: params.typeId,
    author: params.author,
    artist: params.artist,
    username: params.username,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
  });

/** How many filters are on: the sorting is not one of them. */
export const countActiveMangaFilters = (params: MangaListParams): number =>
  [
    toSearchQuery(params.search),
    params.statusId,
    params.typeId,
    params.author,
    params.artist,
    params.username,
  ].filter(Boolean).length;
