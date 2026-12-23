import type { IsoDateString } from './common'

export interface MangaStatus<TDate = IsoDateString> {
  id: string
  label: string
  createdAt: TDate
  updatedAt: TDate
}

export type MangaRating = {
  ratingScore: number
  ratingsCount: number
}

export type MangaStatics = {
  rating: MangaRating
  bookmarksCount: number
  favoritesCount: number
}

/** The statistics of a single manga, which also carry its views. */
export type MangaStaticsWithViews = MangaStatics & {
  views: number | null
}
