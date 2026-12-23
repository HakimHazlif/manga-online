import type { Category } from '@manga-online/contracts'
import { IManga } from '../manga/manga.interface'

export interface ICategory extends Category<Date> {
  manga: IManga[]
}

export type ICategoryWithMangaCount = ICategory & { mangaCount: number }
