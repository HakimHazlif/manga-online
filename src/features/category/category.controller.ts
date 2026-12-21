import { ICategory } from './category.interface'
import { CategoryService } from './category.service'
import { BaseController } from '../../core/controllers/base.controller'
import catchAsync from '../../utils/catchAsync'
import { PaginationParams } from '../../common/pagination.params'
import { SortingParams } from '../../common/sorting.params'
import { WhereCondition } from '../../core/ports/RepositoryOptions'
import { OkResponseWithMetadata } from '../../utils/response/OkResponseWithMetadata'
import { OkResponse } from '../../utils/response/OkResponse'
import { CreatedResponse } from '../../utils/response/CreateResponse'
import { IManga } from '../manga/manga.interface'

export class CategoryController extends BaseController<
  ICategory,
  CategoryService
> {
  constructor(categoryService: CategoryService) {
    super(categoryService)
  }

  findAllForManagement = catchAsync(async (req, res, next) => {
    const filters: WhereCondition<ICategory> = res.locals.filterQueries
    const pagination: PaginationParams = res.locals.pagination
    const sorting: SortingParams<ICategory> = res.locals.sorting

    const [categories, total] = await this.service.findAllWithMangaCount(
      filters,
      pagination,
      sorting
    )

    new OkResponseWithMetadata(
      res,
      categories,
      pagination.offset,
      pagination.limit,
      total
    ).send()
  })

  /** `GET /categories/:id/manage`: the category with its manga count. */
  findOneForManagement = catchAsync(async (req, res, next) => {
    const category = await this.service.findOneWithMangaCount(req.params.id)

    new OkResponse(res, category).send()
  })

  /**
   * Middleware for `GET /categories/:id/manage/manga`. Limits the manga list
   * to the manga bound to the category (`bound=false`: the ones that are not,
   * for the "add manga" picker). The scope comes last: nothing in the query
   * can widen it. `bound` was already validated by `validateFilterDto`.
   */
  scopeMangaToCategory = catchAsync(async (req, res, next) => {
    const { id: categoryId } = req.params

    await this.service.assertExists(categoryId)

    const filters: WhereCondition<IManga> = res.locals.filterQueries ?? {}
    const link = { categoryId }

    // Prisma shape, like the `categories: { some }` filter of the public list
    res.locals.filterQueries = {
      ...filters,
      categories: req.query.bound === 'false' ? { none: link } : { some: link }
    }

    next()
  })

  /** `POST /categories/:id/manga/:mangaId` */
  bindManga = catchAsync(async (req, res, next) => {
    const { id, mangaId } = req.params

    const link = await this.service.bindManga(id, mangaId)

    new CreatedResponse(res, link).send()
  })

  /** `DELETE /categories/:id/manga/:mangaId` */
  unbindManga = catchAsync(async (req, res, next) => {
    const { id, mangaId } = req.params

    await this.service.unbindManga(id, mangaId)

    res.sendStatus(204)
  })

  /** `DELETE /categories/:id/manga` */
  unbindAllManga = catchAsync(async (req, res, next) => {
    await this.service.unbindAllManga(req.params.id)

    res.sendStatus(204)
  })
}
