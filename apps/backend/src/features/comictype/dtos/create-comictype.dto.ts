import { Expose } from 'class-transformer'
import { IsNotEmpty, IsString, Length } from 'class-validator'
import type { ComictypeBody } from '@manga-online/contracts'

export class CreateComictypeDto implements ComictypeBody {
  @Expose()
  @Length(2, 250)
  @IsNotEmpty()
  @IsString()
  label: string
}
