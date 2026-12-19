import { buildWhere } from '../../../utils/buildWhere'
import { FindManagedChapterParams } from '../dto/find-manga-chapter.params'
import { transformManagedChapterFilter } from './transformManagedChapterFilter'

const where = (params: Partial<FindManagedChapterParams>) =>
  buildWhere(
    params as FindManagedChapterParams,
    transformManagedChapterFilter
  ) as Record<string, unknown>

describe('transformManagedChapterFilter', () => {
  it('filters by the chapter number alone, without a volume', () => {
    const result = where({ number: 12 })

    expect(result).toEqual({ number: 12 })
  })

  it('keeps the number and the volume together when both are sent', () => {
    expect(where({ number: 12, volume: 2 })).toEqual({ number: 12, volume: 2 })
  })

  it('turns the manga name into a filter on the manga', () => {
    const result = where({ mangaName: 'one' })

    expect(result.manga).toEqual({
      name: { contains: 'one', mode: 'insensitive' }
    })
    expect(result).not.toHaveProperty('mangaName')
  })

  it('turns the username into a filter on the creator', () => {
    const result = where({ username: 'sam' })

    expect(result.user).toEqual({
      username: { contains: 'sam', mode: 'insensitive' }
    })
    expect(result).not.toHaveProperty('username')
  })

  it('still turns the views bounds into a range', () => {
    const result = where({ viewsMin: 5, viewsMax: 9 })

    expect(result.views).toBeDefined()
    expect(result).not.toHaveProperty('viewsMin')
  })
})
