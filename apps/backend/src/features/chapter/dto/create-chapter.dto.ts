import { Exclude, Expose, Transform, Type } from 'class-transformer'
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Length,
  Matches,
  Min,
  ValidateNested
} from 'class-validator'
import { CreatePageDto } from '../page/dto/create-page.dto'
import { NUMERIC_SLUG } from '../utils/patterns'

export class CreateChapterDto {
  @Expose()
  @IsNotEmpty()
  @Length(1, 250)
  // Should matches numeric string such as "01" or "4.5"
  @Matches(NUMERIC_SLUG)
  slug: string

  @Expose()
  @IsOptional()
  @Length(3, 250)
  @IsString()
  name: string | null

  @Expose()
  @IsNotEmpty()
  @Type(() => Number) // multipart/form-data sends strings
  @IsNumber() // decimals allowed (10.5)
  @Min(0)
  number: number

  @Expose()
  @IsOptional()
  @Type(() => Number) // multipart/form-data sends strings
  @IsPositive()
  @IsInt()
  volume: number | null

  @Expose()
  @IsNotEmpty()
  @IsUUID()
  mangaId: string

  @Expose()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreatePageDto)
  @IsArray()
  @ArrayMaxSize(500)
  pages: CreatePageDto[]
}
