import { CreateComictypeDto } from './create-comictype.dto'

/** `label` is the only editable field, so an update must carry it. */
export class UpdateComictypeDto extends CreateComictypeDto {}
