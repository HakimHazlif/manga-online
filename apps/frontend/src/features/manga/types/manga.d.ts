import type { MangaStatus as MangaStatusContract } from '@manga-online/contracts';
import { Category } from '../../category/types/category';

export type MangaStatus = MangaStatusContract<Date>;

export interface Manga {
  id: string;
  name: string;
  slug: string;
  statusId: string;
  author: string | null;
  otherNames: string | null;
  releaseDate: string;
  summary: string;
  cover: number | null;
  hot: number | null;
  caution: number;
  views: number;
  bulkStatus: string | null;
  artist: string | null;
  typeId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  categories?: Category[];
  status?: MangaStatus;
  rating?: MangaRating;
  bookmarksCount?: number;
  favoritesCount?: number;
}

/** The fields the manga form sends. Empty optional text clears the field on update. */
export interface MangaFormPayload {
  name: string;
  slug: string;
  statusId: string;
  author?: string;
  artist?: string;
  otherNames?: string;
  releaseDate?: string;
  summary?: string;
  caution?: boolean;
  /** Only sent by users with `manage_hot_manga`. */
  hot?: boolean;
  /** An existing comic type. Empty clears it on update. */
  typeId?: string;
  /** Existing categories only. On update the list replaces the old one. */
  categoryIds?: string[];
  /** One image; the backend converts it to WebP. */
  cover?: File;
  /** Update only: remove the current cover. */
  removeCover?: boolean;
}

export type CreateMangaPayload = MangaFormPayload;

/** Update sends only what changed. */
export type UpdateMangaPayload = Partial<MangaFormPayload>;

/** `PATCH /manga/:id` with only `hot`: the dedicated hot-manga page. */
export interface UpdateMangaBody {
  hot?: boolean;
}
