import type { MangaStatus } from '@manga-online/contracts'
import { IManga } from '../manga/manga.interface'

export interface IStatus extends MangaStatus<Date> {
  manga: IManga[]
}
