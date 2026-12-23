import { Expose } from 'class-transformer'
import { IsNotEmpty, IsString, Length, Matches } from 'class-validator'
import type { CreateCategoryBody } from '@manga-online/contracts'

export class CreateCategoryDto implements CreateCategoryBody {
  @Expose()
  @Length(2, 50)
  @IsNotEmpty()
  @IsString()
  name: string

  @Expose()
  @Length(2, 50)
  @IsNotEmpty()
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  slug: string
}
