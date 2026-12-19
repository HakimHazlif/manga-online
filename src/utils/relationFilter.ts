import { WhereCondition } from '../core/ports/RepositoryOptions'
import { escapeLike } from './escapeLike'

/**
 * A nested, case-insensitive "contains" filter on a field of a related
 * model, e.g. `where.user = relationIlike<IUser>('username', 'ali')`.
 *
 * The repository only translates operators on the fields of the model
 * itself, so a relation filter is written in the Prisma shape (the same way
 * the `categories: { some }` filter is). The value is escaped like every
 * other LIKE input, so `%` and `_` match literally.
 */
export const relationIlike = <T>(
  field: keyof T & string,
  value: string
): WhereCondition<T> =>
  ({
    [field]: { contains: escapeLike(value), mode: 'insensitive' }
  }) as unknown as WhereCondition<T>
