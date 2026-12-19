import { Op } from '../../../core/constants/Operators'
import { WhereCondition } from '../../../core/ports/RepositoryOptions'
import { escapeLike } from '../../../utils/escapeLike'
import { relationIlike } from '../../../utils/relationFilter'
import { IUser } from '../../user/user.interface'
import { FindManagedMangaParams } from '../dto/find-managed-manga.params'
import { IManga } from '../manga.interface'
import { transformMangaFilter } from './transformMangaFilter'

/**
 * The dashboard filters by a part of the text, not by the whole text:
 * `author` and `artist` are case-insensitive "contains", and `username`
 * filters by the creator's name. (`GET /manga` keeps its exact match.)
 */
export function transformManagedMangaFilter(
  params: FindManagedMangaParams,
  where: WhereCondition<IManga>
): WhereCondition<IManga> {
  transformMangaFilter(params, where)

  const loose = where as Record<string, unknown>

  for (const field of ['author', 'artist'] as const) {
    const value = params[field]
    if (value !== undefined) loose[field] = Op.ilike(escapeLike(value))
  }

  delete loose.username
  if (params.username !== undefined)
    loose.user = relationIlike<IUser>('username', params.username)

  return where
}
