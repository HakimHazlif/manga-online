import { Expose } from 'class-transformer'
import { IsOptional, IsString, MaxLength } from 'class-validator'
import { FindMangaParams } from './find-manga.params'

/** Query of the dashboard list `GET /manga/mine`. */
export class FindManagedMangaParams extends FindMangaParams {
  /** Part of the creator's username. */
  @Expose()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  username?: string
}
