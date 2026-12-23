import type { IsoDateString } from './common'

export interface Comictype<TDate = IsoDateString> {
  id: string
  label: string
  createdAt: TDate
  updatedAt: TDate
}

/** A row of the dashboard list. */
export interface ManagedComictype<
  TDate = IsoDateString
> extends Comictype<TDate> {
  mangaCount: number
}

export interface ComictypeBody {
  label: string
}
