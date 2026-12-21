import { Expose, Transform } from 'class-transformer'
import { IsBoolean, IsOptional } from 'class-validator'
import { FindManagedMangaParams } from '../../manga/dto/find-managed-manga.params'

/** Query of the dashboard list `GET /categories/:id/manage/manga`. */
export class FindCategoryMangaParams extends FindManagedMangaParams {
  /** `true` (default): the manga bound to the category; `false`: the others. */
  @Expose()
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true
    if (value === 'false') return false
    return value
  })
  @IsBoolean()
  bound?: boolean
}
