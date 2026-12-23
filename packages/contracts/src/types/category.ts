import type { IsoDateString } from './common'

export interface Category<TDate = IsoDateString> {
  id: string
  name: string
  slug: string
  createdAt: TDate
  updatedAt: TDate
}

export interface CreateCategoryBody {
  name: string
  slug: string
}

export type UpdateCategoryBody = Partial<CreateCategoryBody>

/** A row of the dashboard list. */
export interface ManagedCategory<
  TDate = IsoDateString
> extends Category<TDate> {
  mangaCount: number
}
