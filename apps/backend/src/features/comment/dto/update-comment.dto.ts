import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Length
} from 'class-validator'
import { Expose } from 'class-transformer'
import { CommentStatus } from '@manga-online/contracts'
import type { UpdateCommentBody } from '@manga-online/contracts'

export class UpdateCommentImageDto {
  @Expose()
  @IsOptional()
  @IsUUID()
  id?: string

  @Expose()
  @IsNotEmpty()
  @IsString()
  imageUrl: string
}

export class UpdateCommentDto implements UpdateCommentBody {
  @Expose()
  @IsOptional()
  @IsString()
  @Length(1, 1000)
  content?: string

  @Expose()
  @IsEnum(CommentStatus)
  @IsOptional()
  status?: CommentStatus
}
