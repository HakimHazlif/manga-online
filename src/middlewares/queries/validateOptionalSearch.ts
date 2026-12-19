import { SearchQuery } from '../../common/searchQuery'
import catchAsync from '../../utils/catchAsync'
import { validateDto } from '../requests/validateDto.helper'

/**
 * Reads the optional `?search=` of a list into `res.locals.search`.
 * No search, or a blank one, leaves it `undefined`; otherwise it is the
 * trimmed text and follows the rules of `SearchQuery` (2 to 200 characters).
 * `search` is not a column, so `validateFilterDto` never lets it into `where`.
 */
export const validateOptionalSearch = catchAsync(async (req, res, next) => {
  const raw: unknown = req.query.search
  const text = typeof raw === 'string' ? raw.trim() : raw

  if (text === undefined || text === '') {
    res.locals.search = undefined
    return next()
  }

  const { q } = await validateDto(SearchQuery, { q: text })
  res.locals.search = q

  next()
})
