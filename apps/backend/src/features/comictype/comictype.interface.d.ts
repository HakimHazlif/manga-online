import type { Comictype } from '@manga-online/contracts'
export interface IComictype extends Comictype<Date> {
  manga: IManga[]
}

/** A comic type with the number of manga bound to it (dashboard list). */
export type IComictypeWithMangaCount = IComictype & { mangaCount: number }
