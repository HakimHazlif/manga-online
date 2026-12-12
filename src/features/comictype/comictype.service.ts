import { PaginationParams } from '../../common/pagination.params'
import { SortingParams } from '../../common/sorting.params'
import AppError from '../../utils/error/AppError'
import { IBaseRepository } from '../../core/ports/BaseRepository'
import { IComictype, IComictypeWithMangaCount } from './comictype.interface'
import { IManga } from '../manga/manga.interface'
import { BaseService } from '../../core/services/base.service'
import { FindOptionsBuilder } from '../../core/builders/FindOptionsBuilder'
import { comictypeSelector } from '../../adapters/prisma/selectors/comictype.selector'
import { commonSelector } from '../../adapters/prisma/selectors/common.selector'
import { Op } from '../../core/constants/Operators'
import { WhereCondition } from '../../core/ports/RepositoryOptions'

export class ComictypeService extends BaseService<IComictype> {
  constructor(
    protected readonly comictypeRepository: IBaseRepository<IComictype>,
    private readonly mangaRepository: IBaseRepository<IManga>
  ) {
    const selectComictype = {
      ...commonSelector,
      ...comictypeSelector
    }
    super(comictypeRepository, selectComictype, 'comictype')
  }

  async findAllWithMangaCount(
    filters: WhereCondition<IComictype>,
    pagination: PaginationParams,
    sorting: SortingParams<IComictype>
  ): Promise<[IComictypeWithMangaCount[], number]> {
    const [comictypes, total] = await this.findAll(filters, pagination, sorting)

    if (comictypes.length === 0) return [[], total]

    const rows = await this.mangaRepository.aggregate<{
      typeId: string
      manga_count: number
    }>({
      groupBy: ['typeId'],
      where: { typeId: Op.in(comictypes.map((comictype) => comictype.id)) },
      count: { id: { AS: 'manga_count' } }
    })

    const counts = new Map(
      rows.map((row) => [row.typeId, Number(row.manga_count)])
    )

    return [
      comictypes.map((comictype) => ({
        ...comictype,
        mangaCount: counts.get(comictype.id) ?? 0
      })),
      total
    ]
  }

  /** A comic type that still has manga cannot be deleted. */
  async deleteById(id: string): Promise<void> {
    await this.findOneOrFail({ where: { id } })

    const mangaCount = await this.mangaRepository.getCount({
      where: { typeId: id }
    })

    if (mangaCount > 0)
      throw new AppError(
        `لا يمكن حذف هذا النوع لأنه مرتبط بمانجا (العدد: ${mangaCount})`,
        409
      )

    // A manga bound after the count is still stopped by the foreign key.
    await this.repository.delete({ id })
    await this.invalidateCache()
  }

  async findComictypeAndManga(
    id: string,
    pagination: PaginationParams,
    sorting: SortingParams<IComictype>
  ): Promise<[IComictype, number]> {
    const comictype = await this.repository.findOneBy({ id })

    if (!comictype) throw new AppError(`The item with ID ${id} not found`, 404)

    const query = FindOptionsBuilder.create<IManga>()
      .where({
        typeId: id
      })
      .orderBy({ [sorting.sortBy]: sorting.sortOrder })
      .skip(pagination.offset)
      .take(pagination.limit)
      .build()

    const [manga, total] = await this.mangaRepository.findAndCount(query)

    return [{ ...comictype, manga }, total]
  }
}
