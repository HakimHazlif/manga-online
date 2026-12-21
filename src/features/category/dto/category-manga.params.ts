import { Expose } from 'class-transformer'
import { IsNotEmpty, IsUUID } from 'class-validator'

/** Route params of `/categories/:id/manga/:mangaId`. */
export class CategoryMangaParams {
  @Expose()
  @IsNotEmpty()
  @IsUUID()
  id: string

  @Expose()
  @IsNotEmpty()
  @IsUUID()
  mangaId: string
}
