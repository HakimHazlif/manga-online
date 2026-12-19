import { Expose } from 'class-transformer'
import { IsOptional, IsString, MaxLength } from 'class-validator'
import { FindChapterParams } from './find-chapter.params'

/** Query of the chapters of one manga in the dashboard. */
export class FindMangaChapterParams extends FindChapterParams {
  /** Part of the creator's username. */
  @Expose()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  username?: string
}

/** Query of `GET /chapters/mine`: also filters by the manga's name. */
export class FindManagedChapterParams extends FindMangaChapterParams {
  /** Part of the manga's name. */
  @Expose()
  @IsOptional()
  @IsString()
  @MaxLength(250)
  mangaName?: string
}
