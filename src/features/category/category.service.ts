import { IBaseRepository } from '../../core/ports/BaseRepository'
import { ICategory, ICategoryWithMangaCount } from './category.interface'
import { ICategoryManga } from './categoryManga.interface'
import { IManga } from '../manga/manga.interface'
import { BaseService } from '../../core/services/base.service'
import {
  SelectConfig,
  WhereCondition
} from '../../core/ports/RepositoryOptions'
import { commonSelector } from '../../adapters/prisma/selectors/common.selector'
import { categorySelector } from '../../adapters/prisma/selectors/category.selector'
import { PaginationParams } from '../../common/pagination.params'
import { SortingParams } from '../../common/sorting.params'
import { Op } from '../../core/constants/Operators'
import AppError from '../../utils/error/AppError'

export class CategoryService extends BaseService<ICategory> {
  constructor(
    protected readonly categoryRepository: IBaseRepository<ICategory>,
    private readonly categoryMangaRepository: IBaseRepository<ICategoryManga>,
    private readonly mangaRepository: IBaseRepository<IManga>
  ) {
    const selectCategory: SelectConfig<ICategory> = {
      ...commonSelector,
      ...categorySelector
    }
    super(categoryRepository, selectCategory, 'category')
  }

  /** A page of categories, each with the number of manga bound to it. */
  async findAllWithMangaCount(
    filters?: WhereCondition<ICategory>,
    pagination?: PaginationParams,
    sorting?: SortingParams<ICategory>
  ): Promise<[ICategoryWithMangaCount[], number]> {
    const [categories, total] = await this.findAll(filters, pagination, sorting)

    if (categories.length === 0) return [[], total]

    // One grouped query for the whole page instead of one count per category
    const counts = await this.categoryMangaRepository.aggregate<{
      categoryId: string
      mangaCount: number
    }>({
      groupBy: ['categoryId'],
      where: { categoryId: Op.in(categories.map(({ id }) => id)) },
      count: { mangaId: { AS: 'mangaCount' } }
    })

    const countById = new Map(
      counts.map(({ categoryId, mangaCount }) => [categoryId, mangaCount])
    )

    return [
      categories.map((category) => ({
        ...category,
        mangaCount: countById.get(category.id) ?? 0
      })),
      total
    ]
  }

  /** Throws a 404 when the category does not exist. */
  async assertExists(id: string): Promise<void> {
    await this.findOneOrFail({ where: { id }, select: { id: true } })
  }

  /** One category with the number of manga bound to it. */
  async findOneWithMangaCount(id: string): Promise<ICategoryWithMangaCount> {
    const category = await this.findOneOrFail({ where: { id } })

    const mangaCount = await this.categoryMangaRepository.getCount({
      where: { categoryId: id }
    })

    return { ...category, mangaCount }
  }

  /** Binds a manga to a category. Both must exist and not be bound yet. */
  async bindManga(
    categoryId: string,
    mangaId: string
  ): Promise<Pick<ICategoryManga, 'categoryId' | 'mangaId'>> {
    await this.assertExists(categoryId)

    const manga = await this.mangaRepository.findOne({
      where: { id: mangaId },
      select: { id: true }
    })

    if (!manga) throw new AppError('لم يتم العثور على المانجا', 404)

    const link = await this.categoryMangaRepository.findOne({
      where: { categoryId, mangaId },
      select: { categoryId: true }
    })

    if (link) throw new AppError('المانجا مرتبطة بهذا التصنيف مسبقا', 409)

    await this.categoryMangaRepository.createOne({
      data: { categoryId, mangaId }
    })
    await this.invalidateCache()

    return { categoryId, mangaId }
  }

  /** Removes the link between a manga and a category (the manga is kept). */
  async unbindManga(categoryId: string, mangaId: string): Promise<void> {
    const { affected } = await this.categoryMangaRepository.delete({
      categoryId,
      mangaId
    })

    if (affected === 0)
      throw new AppError('المانجا غير مرتبطة بهذا التصنيف', 404)

    await this.invalidateCache()
  }

  /** Removes every link of a category. Returns how many were removed. */
  async unbindAllManga(categoryId: string): Promise<number> {
    await this.assertExists(categoryId)

    const { affected } = await this.categoryMangaRepository.delete({
      categoryId
    })
    await this.invalidateCache()

    return affected
  }

  /**
   * Refuses to delete a category that is bound to a manga. The foreign key is
   * `ON DELETE RESTRICT`, which covers a manga bound after this check.
   */
  async deleteById(id: string): Promise<void> {
    await this.findOneOrFail({ where: { id } })

    const mangaCount = await this.categoryMangaRepository.getCount({
      where: { categoryId: id }
    })

    if (mangaCount > 0)
      throw new AppError(
        `لا يمكن حذف التصنيف لأنه مرتبط بمانجا (العدد: ${mangaCount})`,
        409
      )

    await this.categoryRepository.delete({ id })
    await this.invalidateCache()
  }
}
