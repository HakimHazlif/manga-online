import { composer } from '../../config/ormModule'
import { IComictype } from '../../features/comictype/comictype.interface'
import { onCleanup, uniq } from './db.helpers'

export const COMICTYPE_BASE = '/api/v4/comictypes'

export const comictypeRepository =
  composer.getRepository<IComictype>('Comictype')

/** A unique label that cannot collide with the seeded comic types. */
export const validComictypeBody = () => ({ label: `Type ${uniq()}` })

/**
 * Creates ONE extra comic type through the repository (setup only) and removes
 * it after the test. Run `afterEach(runCleanups)` in the test file.
 */
export async function seedComictype(
  data: Partial<IComictype> = validComictypeBody()
) {
  const comictype = await comictypeRepository.createOne({ data })

  onCleanup(() => comictypeRepository.delete({ id: comictype.id }))

  return comictype
}
