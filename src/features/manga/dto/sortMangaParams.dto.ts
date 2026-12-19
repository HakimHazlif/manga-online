import {
  commonSortingParams,
  SortByParams
} from '../../../common/sorting.params'

export class SortMangaParams extends SortByParams {
  name?: string

  slug?: string

  author?: string

  artist?: string

  releaseDate?: string

  views?: number
}

export const mangaSortingParams = [
  'name',
  'slug',
  'author',
  'artist',
  'releaseDate',
  'views',
  ...commonSortingParams
]
