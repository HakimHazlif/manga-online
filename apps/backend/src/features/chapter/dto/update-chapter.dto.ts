import { Expose } from 'class-transformer'
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Length,
  Matches,
  Min,
  ValidateIf
} from 'class-validator'
import { NUMERIC_SLUG } from '../utils/patterns'
import type { UpdateChapterBody } from '@manga-online/contracts'

export class UpdateChapterDto implements UpdateChapterBody {
  // `null` must be rejected, which @IsOptional() would let through.
  @Expose()
  @ValidateIf((_, value) => value !== undefined)
  @IsNumber()
  @Min(0)
  number?: number

  @Expose()
  @ValidateIf((_, value) => value !== undefined)
  @Length(3, 250)
  @Matches(NUMERIC_SLUG)
  slug?: string

  @Expose()
  @IsOptional()
  @Length(3, 250)
  @IsString()
  name?: string | null

  @Expose()
  @IsOptional()
  @IsPositive()
  @IsInt()
  volume?: number | null
}
