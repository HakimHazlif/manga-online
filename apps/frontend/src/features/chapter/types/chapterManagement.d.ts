import { Manga } from '@/features/manga/types/manga';
import { Chapter, PageTypes } from './chapter';

/** A chapter row returned by `GET /chapters/mine`. */
export type ManagedChapter = Omit<Chapter, 'manga' | 'pages'> & {
  manga: Pick<Manga, 'id' | 'slug' | 'name'>;
};

/** A page already stored on the server. */
export type ManagedPage = Pick<PageTypes, 'id' | 'image' | 'slug'> & {
  external: boolean;
};

/**
 * A page in the editor. Its position in the list is its future slug,
 * so slugs are always 1..n without gaps.
 */
export type PageDraft =
  | { key: string; kind: 'existing'; id: string; src: string }
  | { key: string; kind: 'new'; file: File; src: string };

export type ChapterFields = {
  slug: string;
  name?: string;
  number: number;
  volume?: number;
};

export type CreateChapterPayload = ChapterFields & {
  mangaId: string;
  /** Page files, in reading order. */
  images: File[];
};

/** Mirrors UpdateChapterDto; `null` clears an optional field. */
export type UpdateChapterBody = {
  slug?: string;
  number?: number;
  name?: string | null;
  volume?: number | null;
};

export type UpdateChapterPayload = {
  id: string;
  body: UpdateChapterBody;
};

/**
 * One entry per page, in reading order. `id` keeps an existing page;
 * `upload` points into the uploaded `images` files by index.
 * Existing pages that are not listed are deleted.
 */
export type PageOrderEntry = { id: string } | { upload: number };

export type SyncPagesPayload = {
  chapterId: string;
  order: PageOrderEntry[];
  images: File[];
};
