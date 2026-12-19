import request from 'supertest'
import { app } from '../../app'
import { IManga } from '../../features/manga/manga.interface'
import { userRepository } from '../../features/user/user.module'
import { seedId } from '../../seed/e2e/seed.constants'
import {
  createChapter,
  loginAsAdminWithId,
  loginAsPlainUser,
  loginWithPermissions
} from '../helpers/chapter.helpers'
import { runCleanups, uniq } from '../helpers/db.helpers'
import {
  createOwnedManga,
  MANGA_BASE,
  unknownId
} from '../helpers/manga.helpers'

type Row = Record<string, any>

const idsOf = (body: { data: Row[] }) => body.data.map(({ id }) => id)

describe('Manga dashboard: filters, search, sorting and the details routes', () => {
  afterEach(runCleanups)

  // ───────────────────────────── GET /manga/mine ─────────────────────────────
  describe('GET /manga/mine (filters, search, sorting)', () => {
    it('filters by author and artist with a part of the text, ignoring the case', async () => {
      const user = await loginWithPermissions('manage_manga', 'edit_manga')
      const token = uniq()
      const hit = await createOwnedManga(user.userId, {
        author: `Eiichiro ${token}`,
        artist: `Some ARTIST ${token}`
      })
      await createOwnedManga(user.userId, { author: 'Someone else' })

      const byAuthor = await request(app)
        .get(`${MANGA_BASE}/mine?author=${token.toUpperCase()}`)
        .set('Cookie', user.cookieHeader)
      const byArtist = await request(app)
        .get(`${MANGA_BASE}/mine?artist=some artist ${token}`)
        .set('Cookie', user.cookieHeader)

      expect(idsOf(byAuthor.body)).toEqual([hit.id])
      expect(idsOf(byArtist.body)).toEqual([hit.id])
    })

    it('filters by status and by type', async () => {
      const user = await loginWithPermissions('manage_manga', 'edit_manga')
      const a = await createOwnedManga(user.userId, {
        statusId: seedId('status', 1),
        typeId: seedId('comictype', 1)
      })
      const b = await createOwnedManga(user.userId, {
        statusId: seedId('status', 2),
        typeId: seedId('comictype', 2)
      })

      const byStatus = await request(app)
        .get(`${MANGA_BASE}/mine?statusId=${seedId('status', 2)}`)
        .set('Cookie', user.cookieHeader)
      const byType = await request(app)
        .get(`${MANGA_BASE}/mine?typeId=${seedId('comictype', 1)}`)
        .set('Cookie', user.cookieHeader)

      expect(idsOf(byStatus.body)).toEqual([b.id])
      expect(idsOf(byType.body)).toEqual([a.id])
    })

    it('rejects a typeId that is not a UUID with 400', async () => {
      const user = await loginWithPermissions('manage_manga', 'edit_manga')

      const res = await request(app)
        .get(`${MANGA_BASE}/mine?typeId=abc`)
        .set('Cookie', user.cookieHeader)

      expect(res.status).toBe(400)
    })

    it('searches the name, the slug and the other names', async () => {
      const user = await loginWithPermissions('manage_manga', 'edit_manga')
      const token = uniq()
      const byName = await createOwnedManga(user.userId, {
        name: `Name ${token} x`
      })
      const bySlug = await createOwnedManga(user.userId, {
        slug: `slug-${token}-x`
      })
      const byOther = await createOwnedManga(user.userId, {
        otherNames: `الاسم ${token}`
      })
      await createOwnedManga(user.userId)

      const res = await request(app)
        .get(`${MANGA_BASE}/mine?search=${token}`)
        .set('Cookie', user.cookieHeader)

      expect(res.status).toBe(200)
      expect(idsOf(res.body).sort()).toEqual(
        [byName.id, bySlug.id, byOther.id].sort()
      )
      expect(res.body.pagination.total).toBe(3)
    })

    it('matches the wildcards of the search literally', async () => {
      const user = await loginWithPermissions('manage_manga', 'edit_manga')
      const token = uniq()
      const hit = await createOwnedManga(user.userId, {
        name: `${token} 50% off`
      })
      await createOwnedManga(user.userId, { name: `${token} 500 off` })

      const res = await request(app)
        .get(`${MANGA_BASE}/mine?search=${encodeURIComponent(`${token} 50%`)}`)
        .set('Cookie', user.cookieHeader)

      expect(idsOf(res.body)).toEqual([hit.id])
    })

    it('rejects a one-character search with 400', async () => {
      const user = await loginWithPermissions('manage_manga', 'edit_manga')

      const res = await request(app)
        .get(`${MANGA_BASE}/mine?search=a`)
        .set('Cookie', user.cookieHeader)

      expect(res.status).toBe(400)
    })

    it('sorts by views and by release date', async () => {
      const user = await loginWithPermissions('manage_manga', 'edit_manga')
      const low = await createOwnedManga(user.userId, {
        views: 1,
        releaseDate: '2020'
      })
      const high = await createOwnedManga(user.userId, {
        views: 99,
        releaseDate: '2001'
      })

      const byViews = await request(app)
        .get(`${MANGA_BASE}/mine?sortBy=views&sortOrder=DESC`)
        .set('Cookie', user.cookieHeader)
      const byRelease = await request(app)
        .get(`${MANGA_BASE}/mine?sortBy=releaseDate&sortOrder=ASC`)
        .set('Cookie', user.cookieHeader)

      expect(idsOf(byViews.body)).toEqual([high.id, low.id])
      expect(idsOf(byRelease.body)).toEqual([high.id, low.id])
    })

    it('combines filter, search, sorting and pagination', async () => {
      const user = await loginWithPermissions('manage_manga', 'edit_manga')
      const token = uniq()
      const make = (views: number, statusId = seedId('status', 1)) =>
        createOwnedManga(user.userId, {
          name: `${token} ${views}`,
          views,
          statusId
        })
      const [v1, v2, v3] = [await make(1), await make(2), await make(3)]
      await make(50, seedId('status', 2)) // other status
      await createOwnedManga(user.userId, { views: 60 }) // no token

      const page1 = await request(app)
        .get(
          `${MANGA_BASE}/mine?search=${token}&statusId=${seedId('status', 1)}&sortBy=views&sortOrder=DESC&limit=2&page=1`
        )
        .set('Cookie', user.cookieHeader)
      const page2 = await request(app)
        .get(
          `${MANGA_BASE}/mine?search=${token}&statusId=${seedId('status', 1)}&sortBy=views&sortOrder=DESC&limit=2&page=2`
        )
        .set('Cookie', user.cookieHeader)

      expect(idsOf(page1.body)).toEqual([v3.id, v2.id])
      expect(idsOf(page2.body)).toEqual([v1.id])
      expect(page1.body.pagination.total).toBe(3)
    })

    describe('creator filter', () => {
      it.each(['edit_any_manga', 'delete_any_manga'])(
        'lets %s filter by the creator username (not ADMIN)',
        async (permission) => {
          const viewer = await loginWithPermissions('manage_manga', permission)
          const creator = await loginWithPermissions('edit_manga')
          const other = await loginWithPermissions('edit_manga')
          const mine = await createOwnedManga(creator.userId)
          await createOwnedManga(other.userId)
          const { username } = (await userRepository.findOneBy({
            id: creator.userId
          })) as Row

          const res = await request(app)
            .get(`${MANGA_BASE}/mine?username=${username}`)
            .set('Cookie', viewer.cookieHeader)

          expect(res.status).toBe(200)
          expect(idsOf(res.body)).toEqual([mine.id])
        }
      )

      it('keeps a user with only edit_manga on their own manga, whatever the creator filters say', async () => {
        const user = await loginWithPermissions('manage_manga', 'edit_manga')
        const other = await loginWithPermissions('edit_manga')
        const own = await createOwnedManga(user.userId)
        const foreign = await createOwnedManga(other.userId)
        const { username } = (await userRepository.findOneBy({
          id: other.userId
        })) as Row

        const res = await request(app)
          .get(`${MANGA_BASE}/mine?username=${username}&userId=${other.userId}`)
          .set('Cookie', user.cookieHeader)

        expect(res.status).toBe(200)
        expect(idsOf(res.body)).not.toContain(foreign.id)
        expect(idsOf(res.body)).not.toContain(own.id) // the filters still apply
      })
    })
  })

  // ──────────────────────────── GET /manga/mine/:id ────────────────────────────
  describe('GET /manga/mine/:id', () => {
    const get = (id: string, cookie?: string) =>
      request(app)
        .get(`${MANGA_BASE}/mine/${id}`)
        .set('Cookie', cookie ?? '')

    it('rejects an unauthenticated request with 401', async () => {
      const res = await request(app).get(`${MANGA_BASE}/mine/${unknownId()}`)

      expect(res.status).toBe(401)
    })

    it('rejects a user without manage_manga with 403', async () => {
      const user = await loginWithPermissions('edit_any_manga')
      const manga = await createOwnedManga(user.userId)

      const res = await get(manga.id, user.cookieHeader)

      expect(res.status).toBe(403)
    })

    it('rejects a plain user with 403', async () => {
      const user = await loginAsPlainUser()

      const res = await get(unknownId(), user.cookieHeader)

      expect(res.status).toBe(403)
    })

    it('rejects an id that is not a UUID with 400', async () => {
      const user = await loginWithPermissions('manage_manga', 'edit_manga')

      const res = await get('abc', user.cookieHeader)

      expect(res.status).toBe(400)
    })

    it('answers 404 for an unknown manga', async () => {
      const user = await loginWithPermissions('manage_manga', 'edit_any_manga')

      const res = await get(unknownId(), user.cookieHeader)

      expect(res.status).toBe(404)
    })

    it.each(['edit_manga', 'delete_manga'])(
      'returns the own manga to a user with %s, with the creator, the author and the categories',
      async (permission) => {
        const user = await loginWithPermissions('manage_manga', permission)
        const manga = await createOwnedManga(user.userId, { author: 'Oda' })

        const res = await get(manga.id, user.cookieHeader)

        expect(res.status).toBe(200)
        expect(res.body.data).toMatchObject({
          id: manga.id,
          userId: user.userId,
          author: 'Oda'
        })
        expect(res.body.data).toHaveProperty('categories')
        expect(res.body.data).toHaveProperty('status')
      }
    )

    it('rejects an owner who holds no edit or delete permission with 403', async () => {
      const user = await loginWithPermissions('manage_manga', 'add_manga')
      const manga = await createOwnedManga(user.userId)

      const res = await get(manga.id, user.cookieHeader)

      expect(res.status).toBe(403)
    })

    it('rejects the manga of another user for edit_manga and delete_manga with 403', async () => {
      const user = await loginWithPermissions(
        'manage_manga',
        'edit_manga',
        'delete_manga'
      )
      const other = await loginWithPermissions('edit_manga')
      const manga = await createOwnedManga(other.userId)

      const res = await get(manga.id, user.cookieHeader)

      expect(res.status).toBe(403)
    })

    it.each(['edit_any_manga', 'delete_any_manga'])(
      'returns the manga of another user for %s',
      async (permission) => {
        const user = await loginWithPermissions('manage_manga', permission)
        const other = await loginWithPermissions('edit_manga')
        const manga = await createOwnedManga(other.userId)

        const res = await get(manga.id, user.cookieHeader)

        expect(res.status).toBe(200)
        expect(res.body.data.id).toBe(manga.id)
      }
    )

    it('returns any manga to ADMIN', async () => {
      const admin = await loginAsAdminWithId()
      const other = await loginWithPermissions('edit_manga')
      const manga = await createOwnedManga(other.userId)

      const res = await get(manga.id, admin.cookieHeader)

      expect(res.status).toBe(200)
    })
  })

  // ───────────────────── GET /manga/mine/:id/chapters ─────────────────────
  describe('GET /manga/mine/:id/chapters', () => {
    const chaptersOf = (mangaId: string, query = '', cookie = '') =>
      request(app)
        .get(`${MANGA_BASE}/mine/${mangaId}/chapters${query}`)
        .set('Cookie', cookie)

    /** An owner of a manga that holds chapters of several creators. */
    const scene = async (ownerPermissions: string[]) => {
      const owner = await loginWithPermissions(
        'manage_manga',
        'edit_manga',
        ...ownerPermissions
      )
      const other = await loginWithPermissions('edit_chapter')
      const manga: IManga = await createOwnedManga(owner.userId)
      const own = await createChapter({
        mangaId: manga.id,
        userId: owner.userId,
        slug: 'own',
        number: 1,
        name: 'Own chapter'
      })
      const foreign = await createChapter({
        mangaId: manga.id,
        userId: other.userId,
        slug: 'foreign',
        number: 2,
        volume: 7,
        name: 'Foreign chapter',
        views: 50
      })
      // A chapter of ANOTHER manga must never appear.
      const elsewhere = await createOwnedManga(owner.userId)
      await createChapter({
        mangaId: elsewhere.id,
        userId: owner.userId,
        slug: 'elsewhere'
      })

      return { owner, other, manga, own, foreign }
    }

    it('rejects an unauthenticated request with 401', async () => {
      const res = await request(app).get(
        `${MANGA_BASE}/mine/${unknownId()}/chapters`
      )

      expect(res.status).toBe(401)
    })

    it('rejects a user who cannot manage the manga with 403', async () => {
      const { manga } = await scene([])
      const stranger = await loginWithPermissions(
        'manage_manga',
        'edit_manga',
        'edit_chapter'
      )

      const res = await chaptersOf(manga.id, '', stranger.cookieHeader)

      expect(res.status).toBe(403)
    })

    it('lists EVERY chapter of the manga, whoever created it, and no other', async () => {
      const { owner, manga, own, foreign } = await scene([])

      const res = await chaptersOf(manga.id, '', owner.cookieHeader)

      expect(res.status).toBe(200)
      expect(idsOf(res.body).sort()).toEqual([own.id, foreign.id].sort())
      expect(res.body.pagination.total).toBe(2)
    })

    it('answers 404 for an unknown manga', async () => {
      const user = await loginWithPermissions('manage_manga', 'edit_any_manga')

      const res = await chaptersOf(unknownId(), '', user.cookieHeader)

      expect(res.status).toBe(404)
    })

    it('filters by the chapter number without a volume, and by volume', async () => {
      const { owner, manga, foreign } = await scene([])

      const byNumber = await chaptersOf(
        manga.id,
        '?number=2',
        owner.cookieHeader
      )
      const byVolume = await chaptersOf(
        manga.id,
        '?volume=7',
        owner.cookieHeader
      )
      const none = await chaptersOf(
        manga.id,
        '?number=2&volume=8',
        owner.cookieHeader
      )

      expect(idsOf(byNumber.body)).toEqual([foreign.id])
      expect(idsOf(byVolume.body)).toEqual([foreign.id])
      expect(idsOf(none.body)).toEqual([])
    })

    it('searches the name and the slug', async () => {
      const { owner, manga, own, foreign } = await scene([])

      const byName = await chaptersOf(
        manga.id,
        '?search=foreign chap',
        owner.cookieHeader
      )
      const bySlug = await chaptersOf(
        manga.id,
        '?search=own',
        owner.cookieHeader
      )

      expect(idsOf(byName.body)).toEqual([foreign.id])
      expect(idsOf(bySlug.body)).toEqual([own.id])
    })

    it('sorts by number and by views', async () => {
      const { owner, manga, own, foreign } = await scene([])

      const byNumber = await chaptersOf(
        manga.id,
        '?sortBy=number&sortOrder=DESC',
        owner.cookieHeader
      )
      const byViews = await chaptersOf(
        manga.id,
        '?sortBy=views&sortOrder=DESC',
        owner.cookieHeader
      )

      expect(idsOf(byNumber.body)).toEqual([foreign.id, own.id])
      expect(idsOf(byViews.body)).toEqual([foreign.id, own.id])
    })

    it('paginates and keeps the total of the whole result', async () => {
      const { owner, manga } = await scene([])

      const res = await chaptersOf(
        manga.id,
        '?limit=1&page=2&sortBy=number&sortOrder=ASC',
        owner.cookieHeader
      )

      expect(res.body.data).toHaveLength(1)
      expect(res.body.pagination.total).toBe(2)
    })

    describe('mine', () => {
      it('mine=true lists the chapters of the current user, mine=false the others', async () => {
        const { owner, manga, own, foreign } = await scene([])

        const mine = await chaptersOf(
          manga.id,
          '?mine=true',
          owner.cookieHeader
        )
        const others = await chaptersOf(
          manga.id,
          '?mine=false',
          owner.cookieHeader
        )

        expect(idsOf(mine.body)).toEqual([own.id])
        expect(idsOf(others.body)).toEqual([foreign.id])
      })

      it('rejects another value with 400', async () => {
        const { owner, manga } = await scene([])

        const res = await chaptersOf(
          manga.id,
          '?mine=maybe',
          owner.cookieHeader
        )

        expect(res.status).toBe(400)
      })
    })

    describe('creator filter', () => {
      it('rejects userId of another creator without edit_any_chapter or delete_any_chapter with 403', async () => {
        const { owner, other, manga } = await scene(['edit_chapter'])

        const res = await chaptersOf(
          manga.id,
          `?userId=${other.userId}`,
          owner.cookieHeader
        )

        expect(res.status).toBe(403)
      })

      it('rejects username without edit_any_chapter or delete_any_chapter with 403', async () => {
        const { owner, manga } = await scene([])

        const res = await chaptersOf(
          manga.id,
          '?username=abc',
          owner.cookieHeader
        )

        expect(res.status).toBe(403)
      })

      it.each(['edit_any_chapter', 'delete_any_chapter'])(
        'lets %s filter by userId and by username',
        async (permission) => {
          const { owner, other, manga, foreign } = await scene([permission])
          const { username } = (await userRepository.findOneBy({
            id: other.userId
          })) as Row

          const byId = await chaptersOf(
            manga.id,
            `?userId=${other.userId}`,
            owner.cookieHeader
          )
          const byName = await chaptersOf(
            manga.id,
            `?username=${username}`,
            owner.cookieHeader
          )

          expect(idsOf(byId.body)).toEqual([foreign.id])
          expect(idsOf(byName.body)).toEqual([foreign.id])
        }
      )
    })

    it('shows chapters the user cannot manage, yet the edit and delete routes still refuse them', async () => {
      const { owner, manga, foreign } = await scene([
        'edit_chapter',
        'delete_chapter'
      ])

      const list = await chaptersOf(manga.id, '', owner.cookieHeader)
      const patch = await request(app)
        .patch(`/api/v4/chapters/${foreign.id}`)
        .set('Cookie', owner.cookieHeader)
        .send({ name: 'hijacked' })
      const del = await request(app)
        .delete(`/api/v4/chapters/${foreign.id}`)
        .set('Cookie', owner.cookieHeader)

      expect(idsOf(list.body)).toContain(foreign.id)
      expect(patch.status).toBe(403)
      expect(del.status).toBe(403)
    })
  })

  // ──────── update and delete permissions are evaluated independently ────────
  describe('chapter update and delete are independent', () => {
    const setup = async (permissions: string[]) => {
      const user = await loginWithPermissions(...permissions)
      const other = await loginWithPermissions('edit_chapter')
      const manga = await createOwnedManga(other.userId)
      const foreign = await createChapter({
        mangaId: manga.id,
        userId: other.userId
      })

      return { user, foreign }
    }

    it('edit_any_chapter alone updates any chapter but cannot delete one', async () => {
      const { user, foreign } = await setup(['edit_any_chapter'])

      const patch = await request(app)
        .patch(`/api/v4/chapters/${foreign.id}`)
        .set('Cookie', user.cookieHeader)
        .send({ name: 'renamed' })
      const del = await request(app)
        .delete(`/api/v4/chapters/${foreign.id}`)
        .set('Cookie', user.cookieHeader)

      expect(patch.status).toBe(200)
      expect(del.status).toBe(403)
    })

    it('delete_any_chapter alone deletes any chapter but cannot update one', async () => {
      const { user, foreign } = await setup(['delete_any_chapter'])

      const patch = await request(app)
        .patch(`/api/v4/chapters/${foreign.id}`)
        .set('Cookie', user.cookieHeader)
        .send({ name: 'renamed' })
      const del = await request(app)
        .delete(`/api/v4/chapters/${foreign.id}`)
        .set('Cookie', user.cookieHeader)

      expect(patch.status).toBe(403)
      expect(del.status).toBe(204)
    })

    it('edit_chapter with delete_any_chapter: updates only own chapters, deletes any', async () => {
      const { user, foreign } = await setup([
        'edit_chapter',
        'delete_any_chapter'
      ])

      const patch = await request(app)
        .patch(`/api/v4/chapters/${foreign.id}`)
        .set('Cookie', user.cookieHeader)
        .send({ name: 'renamed' })
      const del = await request(app)
        .delete(`/api/v4/chapters/${foreign.id}`)
        .set('Cookie', user.cookieHeader)

      expect(patch.status).toBe(403)
      expect(del.status).toBe(204)
    })
  })

  // ───────── update and delete of the manga are independent too ─────────
  describe('manga update and delete are independent', () => {
    it('edit_any_manga alone cannot delete the manga of another user', async () => {
      const user = await loginWithPermissions('edit_any_manga')
      const other = await loginWithPermissions('edit_manga')
      const manga = await createOwnedManga(other.userId)

      const del = await request(app)
        .delete(`${MANGA_BASE}/${manga.id}`)
        .set('Cookie', user.cookieHeader)

      expect(del.status).toBe(403)
    })

    it('delete_any_manga alone cannot update the manga of another user', async () => {
      const user = await loginWithPermissions('delete_any_manga')
      const other = await loginWithPermissions('edit_manga')
      const manga = await createOwnedManga(other.userId)

      const patch = await request(app)
        .patch(`${MANGA_BASE}/${manga.id}`)
        .set('Cookie', user.cookieHeader)
        .send({ name: 'hijacked name' })

      expect(patch.status).toBe(403)
    })
  })

  // ──────── GET /chapters/mine: the reusable filters of the chapter list ────────
  describe('GET /chapters/mine (manga name, creator, search)', () => {
    it('filters by a part of the manga name and by the creator username', async () => {
      const viewer = await loginWithPermissions(
        'manage_chapters',
        'edit_any_chapter'
      )
      const creator = await loginWithPermissions('edit_chapter')
      const token = uniq()
      const manga = await createOwnedManga(creator.userId, {
        name: `Manga ${token}`
      })
      const other = await createOwnedManga(creator.userId)
      const hit = await createChapter({
        mangaId: manga.id,
        userId: creator.userId
      })
      await createChapter({ mangaId: other.id, userId: creator.userId })
      const { username } = (await userRepository.findOneBy({
        id: creator.userId
      })) as Row

      const byManga = await request(app)
        .get(`/api/v4/chapters/mine?mangaName=${token.toUpperCase()}`)
        .set('Cookie', viewer.cookieHeader)
      const byCreator = await request(app)
        .get(`/api/v4/chapters/mine?username=${username}&mangaName=${token}`)
        .set('Cookie', viewer.cookieHeader)

      expect(idsOf(byManga.body)).toEqual([hit.id])
      expect(idsOf(byCreator.body)).toEqual([hit.id])
    })

    it('keeps a user with only edit_chapter on their own chapters even with a username filter', async () => {
      const user = await loginWithPermissions('manage_chapters', 'edit_chapter')
      const other = await loginWithPermissions('edit_chapter')
      const manga = await createOwnedManga(other.userId)
      const foreign = await createChapter({
        mangaId: manga.id,
        userId: other.userId
      })
      const { username } = (await userRepository.findOneBy({
        id: other.userId
      })) as Row

      const res = await request(app)
        .get(`/api/v4/chapters/mine?username=${username}`)
        .set('Cookie', user.cookieHeader)

      expect(res.status).toBe(200)
      expect(idsOf(res.body)).not.toContain(foreign.id)
    })

    it('searches the chapter name and slug together with the other filters', async () => {
      const viewer = await loginWithPermissions(
        'manage_chapters',
        'edit_any_chapter'
      )
      const manga = await createOwnedManga(viewer.userId)
      const token = uniq()
      const hit = await createChapter({
        mangaId: manga.id,
        userId: viewer.userId,
        name: `Arc ${token}`,
        number: 5
      })
      await createChapter({
        mangaId: manga.id,
        userId: viewer.userId,
        name: `Arc ${token}`,
        slug: 'other-number',
        number: 6
      })

      const res = await request(app)
        .get(`/api/v4/chapters/mine?search=${token}&number=5`)
        .set('Cookie', viewer.cookieHeader)

      expect(idsOf(res.body)).toEqual([hit.id])
    })
  })
})
