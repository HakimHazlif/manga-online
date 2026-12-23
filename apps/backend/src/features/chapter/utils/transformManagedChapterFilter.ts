import { WhereCondition } from '../../../core/ports/RepositoryOptions'
import { relationIlike } from '../../../utils/relationFilter'
import { IManga } from '../../manga/manga.interface'
import { IUser } from '../../user/user.interface'
import { IChapter } from '../chapter.interface'
import { FindManagedChapterParams } from '../dto/find-manga-chapter.params'
import { transformChapterFilter } from './transformChapterFilter'

/**
 * The dashboard filters by the creator's username and the manga's name,
 * both as a case-insensitive part of the text. They are not columns of the
 * chapter, so they become relation filters.
 */
export function transformManagedChapterFilter(
  params: FindManagedChapterParams,
  where: WhereCondition<IChapter>
): WhereCondition<IChapter> {
  transformChapterFilter(params, where)

  const loose = where as Record<string, unknown>
  delete loose.username
  delete loose.mangaName

  if (params.username !== undefined)
    loose.user = relationIlike<IUser>('username', params.username)

  if (params.mangaName !== undefined)
    loose.manga = relationIlike<IManga>('name', params.mangaName)

  return where
}
