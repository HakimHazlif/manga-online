import { ComictypeService } from './comictype.service'
import catchAsync from '../../utils/catchAsync'
import { PaginationParams } from '../../common/pagination.params'
import { SortingParams } from '../../common/sorting.params'
import { toSnakeCase } from '../../utils/helperFuns'
import { IComictype } from './comictype.interface'
import { BaseController } from '../../core/controllers/base.controller'
import { WhereCondition } from '../../core/ports/RepositoryOptions'
import { OkResponseWithMetadata } from '../../utils/response/OkResponseWithMetadata'

export class ComictypeController extends BaseController<
  IComictype,
  ComictypeService
> {
  constructor(comictypeService: ComictypeService) {
    super(comictypeService)
  }

  findAllForManagement = catchAsync(async (req, res, next) => {
    const filters: WhereCondition<IComictype> = res.locals.filterQueries
    const pagination: PaginationParams = res.locals.pagination
    const sorting: SortingParams<IComictype> = res.locals.sorting

    const [comictypes, total] = await this.service.findAllWithMangaCount(
      filters,
      pagination,
      sorting
    )

    new OkResponseWithMetadata(
      res,
      comictypes,
      pagination.offset,
      pagination.limit,
      total
    ).send()
  })

  findComictypeAndManga = catchAsync(async (req, res, next) => {
    const { id } = req.params
    const pagination: PaginationParams = res.locals.pagination
    const sorting: SortingParams<IComictype> = res.locals.sorting

    const [comictype, total] = await this.service.findComictypeAndManga(
      id,
      pagination,
      sorting
    )

    res.status(200).json({
      status: 'success',
      data: comictype,
      metadata: {
        page:
          pagination.offset === 0
            ? 1
            : pagination.offset / pagination.limit + 1,
        resultsNumber: comictype.manga?.length || 0,
        pages: pagination.limit > 0 ? Math.ceil(total / pagination.limit) : 0,
        total
      }
    })
  })
}
