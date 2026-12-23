import { WhereCondition } from '../../../core/ports/RepositoryOptions'
import { FindCategoryMangaParams } from '../dto/find-category-manga.params'
import { IManga } from '../../manga/manga.interface'
import { transformManagedMangaFilter } from '../../manga/utils/transformManagedMangaFilter'

/** The managed manga filters, without `bound`: it is not a column. */
export function transformCategoryMangaFilter(
  params: FindCategoryMangaParams,
  where: WhereCondition<IManga>
): WhereCondition<IManga> {
  transformManagedMangaFilter(params, where)

  delete (where as Record<string, unknown>).bound

  return where
}
