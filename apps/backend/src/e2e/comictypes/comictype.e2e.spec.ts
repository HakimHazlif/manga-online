import request from 'supertest'
import { randomUUID } from 'crypto'
import { app } from '../../app'
import {
  loginAsSeedAdmin,
  loginAsSeedRegularUser
} from '../helpers/auth.helpers'
import { loginWithPermissions } from '../helpers/chapter.helpers'

import {
  countRows,
  runCleanups,
  trackCreated,
  uniq
} from '../helpers/db.helpers'
import { createOwnedManga } from '../helpers/manga.helpers'
import { SEED_USERS, seedId } from '../../seed/e2e/seed.constants'
import {
  COMICTYPE_BASE,
  comictypeRepository,
  seedComictype,
  validComictypeBody
} from '../helpers/comictype.helpers'

describe('Comic type management endpoints', () => {
  let adminCookie: string
  let userCookie: string

  beforeAll(async () => {
    adminCookie = (await loginAsSeedAdmin()).cookieHeader
    userCookie = (await loginAsSeedRegularUser()).cookieHeader
  })

  afterEach(runCleanups)

  const storedLabel = async (id: string) =>
    (await comictypeRepository.findOneBy({ id }))?.label

  describe('GET /comictypes/manage', () => {
    const getType = async (label: string) =>
      request(app)
        .get(`${COMICTYPE_BASE}/manage`)
        .query({ label })
        .set('Cookie', adminCookie)

    it('returns each type with the number of its manga', async () => {
      const used = await seedComictype()
      const unused = await seedComictype()
      await createOwnedManga(SEED_USERS.admin.id, { typeId: used.id })
      await createOwnedManga(SEED_USERS.admin.id, { typeId: used.id })

      const usedRes = await getType(used.label)
      const unusedRes = await getType(unused.label)

      expect(usedRes.status).toBe(200)
      expect(usedRes.body.data).toEqual([
        expect.objectContaining({ id: used.id, mangaCount: 2 })
      ])
      expect(usedRes.body.metadata.total).toBe(1)
      expect(unusedRes.body.data[0].mangaCount).toBe(0)
    })

    it('returns 401 without authentication and 403 without the permission', async () => {
      const anonymous = await request(app).get(`${COMICTYPE_BASE}/manage`)
      const regular = await request(app)
        .get(`${COMICTYPE_BASE}/manage`)
        .set('Cookie', userCookie)

      expect(anonymous.status).toBe(401)
      expect(regular.status).toBe(403)
    })
  })

  describe('POST /comictypes', () => {
    it('creates a type for a user with add_comictype', async () => {
      const user = await loginWithPermissions('add_comictype')
      const body = validComictypeBody()

      const res = await request(app)
        .post(COMICTYPE_BASE)
        .set('Cookie', user.cookieHeader)
        .send(body)
      trackCreated(comictypeRepository, res)

      expect(res.status).toBe(201)
      expect(res.body.data).toMatchObject(body)
      expect(await storedLabel(res.body.data.id)).toBe(body.label)
    })

    it('rejects an anonymous user and a user without the permission', async () => {
      const before = await countRows(comictypeRepository)

      const anonymous = await request(app)
        .post(COMICTYPE_BASE)
        .send(validComictypeBody())
      const regular = await request(app)
        .post(COMICTYPE_BASE)
        .set('Cookie', userCookie)
        .send(validComictypeBody())
      trackCreated(comictypeRepository, anonymous)
      trackCreated(comictypeRepository, regular)

      expect(anonymous.status).toBe(401)
      expect(regular.status).toBe(403)
      expect(await countRows(comictypeRepository)).toBe(before)
    })

    it.each([
      ['empty body', {}],
      ['blank label', { label: '   ' }],
      ['label too short', { label: 'a' }],
      ['label too long', { label: 'a'.repeat(251) }],
      ['label not a string', { label: 123 }]
    ])('rejects an invalid body (%s) with 400', async (_name, body) => {
      const before = await countRows(comictypeRepository)

      const res = await request(app)
        .post(COMICTYPE_BASE)
        .set('Cookie', adminCookie)
        .send(body)
      trackCreated(comictypeRepository, res)

      expect(res.status).toBe(400)
      expect(await countRows(comictypeRepository)).toBe(before)
    })
  })

  describe('PATCH /comictypes/:id', () => {
    it('renames a type for a user with edit_comictype', async () => {
      const user = await loginWithPermissions('edit_comictype')
      const comictype = await seedComictype()
      const label = `Renamed ${uniq()}`

      const res = await request(app)
        .patch(`${COMICTYPE_BASE}/${comictype.id}`)
        .set('Cookie', user.cookieHeader)
        .send({ label })

      expect(res.status).toBe(200)
      expect(await storedLabel(comictype.id)).toBe(label)
    })

    it('rejects a user without edit_comictype and keeps the label', async () => {
      const user = await loginWithPermissions('add_comictype')
      const comictype = await seedComictype()

      const res = await request(app)
        .patch(`${COMICTYPE_BASE}/${comictype.id}`)
        .set('Cookie', user.cookieHeader)
        .send({ label: 'Renamed' })

      expect(res.status).toBe(403)
      expect(await storedLabel(comictype.id)).toBe(comictype.label)
    })

    it('returns 400 for an empty body and 404 for an unknown id', async () => {
      const comictype = await seedComictype()

      const empty = await request(app)
        .patch(`${COMICTYPE_BASE}/${comictype.id}`)
        .set('Cookie', adminCookie)
        .send({})
      const unknown = await request(app)
        .patch(`${COMICTYPE_BASE}/${randomUUID()}`)
        .set('Cookie', adminCookie)
        .send({ label: 'Renamed' })

      expect(empty.status).toBe(400)
      expect(unknown.status).toBe(404)
    })
  })

  describe('DELETE /comictypes/:id', () => {
    it('deletes an unused type for a user with delete_comictype', async () => {
      const user = await loginWithPermissions('delete_comictype')
      const comictype = await seedComictype()

      const res = await request(app)
        .delete(`${COMICTYPE_BASE}/${comictype.id}`)
        .set('Cookie', user.cookieHeader)

      expect(res.status).toBe(204)
      expect(await storedLabel(comictype.id)).toBeUndefined()
    })

    it('returns 409 and keeps a type that has manga', async () => {
      const comictype = await seedComictype()
      await createOwnedManga(SEED_USERS.admin.id, { typeId: comictype.id })

      const res = await request(app)
        .delete(`${COMICTYPE_BASE}/${comictype.id}`)
        .set('Cookie', adminCookie)

      expect(res.status).toBe(409)
      expect(await storedLabel(comictype.id)).toBe(comictype.label)
    })

    it('rejects a user without delete_comictype', async () => {
      const comictype = await seedComictype()

      const res = await request(app)
        .delete(`${COMICTYPE_BASE}/${comictype.id}`)
        .set('Cookie', userCookie)

      expect(res.status).toBe(403)
      expect(await storedLabel(comictype.id)).toBe(comictype.label)
    })

    it('returns 404 for an unknown id and 400 for a malformed one', async () => {
      const unknown = await request(app)
        .delete(`${COMICTYPE_BASE}/${randomUUID()}`)
        .set('Cookie', adminCookie)
      const malformed = await request(app)
        .delete(`${COMICTYPE_BASE}/not-a-uuid`)
        .set('Cookie', adminCookie)

      expect(unknown.status).toBe(404)
      expect(malformed.status).toBe(400)
    })

    it('keeps a seeded type that is in use', async () => {
      const id = seedId('comictype', 1)

      const res = await request(app)
        .delete(`${COMICTYPE_BASE}/${id}`)
        .set('Cookie', adminCookie)

      expect(res.status).toBe(409)
      expect(await storedLabel(id)).toBeDefined()
    })
  })
})
