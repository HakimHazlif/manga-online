import type { BookmarkStatus } from '../enums/bookmark'
import type { IsoDateString } from './common'

export interface MangaBookmark<TDate = IsoDateString> {
  id: string
  userId: string
  mangaId: string
  status: BookmarkStatus
  createdAt: TDate
  updatedAt: TDate
}

export interface ChapterBookmark<TDate = IsoDateString> {
  id: string
  userId: string
  chapterId: string
  status: BookmarkStatus
  createdAt: TDate
  updatedAt: TDate
}

export interface MangaFavorite<TDate = IsoDateString> {
  id: string
  userId: string
  mangaId: string
  createdAt: TDate
  updatedAt: TDate
}

export interface ChapterFavorite<TDate = IsoDateString> {
  id: string
  userId: string
  chapterId: string
  createdAt: TDate
  updatedAt: TDate
}

export type BookmarksCount = {
  bookmarksCount: number
}

export type FavoritesCount = {
  favoritesCount: number
}

export interface Rating<TDate = IsoDateString> {
  id: string
  userId: string
  mangaId: string
  score: number
  createdAt: TDate
  updatedAt: TDate
}
