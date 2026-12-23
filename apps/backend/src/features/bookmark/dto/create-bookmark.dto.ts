import { Expose } from 'class-transformer'
import { IsEnum, IsOptional } from 'class-validator'
import { BookmarkStatus } from '@manga-online/contracts'

export class BookmarkDto {
  @Expose()
  @IsOptional()
  @IsEnum(BookmarkStatus)
  status: BookmarkStatus
}
