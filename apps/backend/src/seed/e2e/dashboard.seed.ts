import '../../e2e/setup/loadEnv' // MUST stay first: loads .env.e2e before Prisma reads DATABASE_URL
import * as bcrypt from 'bcrypt'
import { PrismaManager } from '../../adapters/prisma/prisma.manager'
import {
  assertConnectedToE2eDatabase,
  assertE2eEnvironment
} from '../../e2e/setup/assertE2eDatabase'
import { PERMISSION_ACTIONS, SEED_PASSWORD, seedId } from './seed.constants'
import {
  DASHBOARD_ACCOUNTS,
  DASHBOARD_ACCOUNT_DATE,
  DASHBOARD_CHAPTERS,
  DASHBOARD_COMMENTS,
  DASHBOARD_ENGAGEMENT,
  DASHBOARD_ID_OFFSET,
  DASHBOARD_MANGAS,
  DASHBOARD_POSTS,
  DASHBOARD_READERS,
  ReaderKey,
  agedDate,
  dashboardMangaName,
  dashboardMangaSlug
} from './dashboard.constants'

/**
 * Seeds the dashboard scenarios.
 *
 *   npm run e2e:dashboard         reset + base seed + this seed
 *   npm run e2e:dashboard:empty   reset + accounts only (empty states)
 *
 * Re-running it replaces its own dated rows, so nothing is duplicated.
 * DASHBOARD_SEED_ANCHOR (ISO date) sets "now"; default: the current time.
 */

const id = (entity: Parameters<typeof seedId>[0], index: number) =>
  seedId(entity, DASHBOARD_ID_OFFSET + index + 1)

async function main() {
  assertE2eEnvironment()

  const accountsOnly = process.argv.includes('--accounts-only')
  const anchor = new Date(process.env.DASHBOARD_SEED_ANCHOR ?? Date.now())
  if (Number.isNaN(anchor.getTime()))
    throw new Error('DASHBOARD_SEED_ANCHOR is not a valid date')

  const manager = PrismaManager.getInstance()
  const client = manager.getClient()

  await assertConnectedToE2eDatabase(client)

  // ---------------------------------------------------------------- roles and accounts
  await client.permission.createMany({
    data: PERMISSION_ACTIONS.map((name, i) => ({
      id: seedId('permission', i + 1),
      name,
      displayName: name.replace(/_/g, ' ')
    })),
    skipDuplicates: true
  })

  const password = await bcrypt.hash(SEED_PASSWORD, 10)
  const accounts = Object.entries(DASHBOARD_ACCOUNTS)

  await client.role.createMany({
    data: accounts.map(([key], i) => ({
      id: id('role', i),
      name: `Dash ${key}`,
      slug: `dash-${key}`
    })),
    skipDuplicates: true
  })

  const permissionRoles = accounts.flatMap(([, names], roleIndex) =>
    names.map((name) => {
      const permission = PERMISSION_ACTIONS.indexOf(
        name as (typeof PERMISSION_ACTIONS)[number]
      )
      if (permission < 0) throw new Error(`Unknown permission "${name}"`)

      return {
        permissionId: seedId('permission', permission + 1),
        roleId: id('role', roleIndex)
      }
    })
  )

  // The dashboard roles are replaced as a whole, so a removed permission goes away
  await client.permissionRole.deleteMany({
    where: { roleId: { in: accounts.map((_, i) => id('role', i)) } }
  })
  await client.permissionRole.createMany({
    data: permissionRoles.map((row, i) => ({
      ...row,
      id: id('permissionRole', i)
    }))
  })

  await client.user.createMany({
    data: accounts.map(([key], i) => ({
      id: id('user', i),
      username: `dash_${key}`,
      email: `dash.${key}@e2e.test`,
      password,
      roleId: id('role', i),
      isVerified: true,
      createdAt: DASHBOARD_ACCOUNT_DATE
    })),
    skipDuplicates: true
  })

  if (!accountsOnly) await seedContent(client, anchor, password)

  await manager.disconnect()
  console.log(
    `✅ Dashboard seed completed (${accountsOnly ? 'accounts only' : anchor.toISOString()})`
  )
}

async function seedContent(
  client: ReturnType<PrismaManager['getClient']>,
  anchor: Date,
  password: string
) {
  const readerIds = {} as Record<ReaderKey, string>
  DASHBOARD_READERS.forEach((reader, i) => {
    readerIds[reader.key] = id('user', 100 + i)
  })

  const mangaId = (key: string) =>
    id(
      'manga',
      DASHBOARD_MANGAS.findIndex((manga) => manga.key === key)
    )
  const chapterId = (index: number) => id('chapter', index)
  const postId = (index: number) => id('post', index)
  const echo = mangaId('echo')

  // Remove the dated rows of a previous run (children first)
  const own = (entity: Parameters<typeof seedId>[0], count: number) => ({
    id: { in: Array.from({ length: count }, (_, i) => id(entity, i)) }
  })
  const commentCount = DASHBOARD_COMMENTS.length
  const readerIdList = Object.values(readerIds)

  await client.mangaComment.deleteMany({
    where: own('mangaComment', commentCount)
  })
  await client.chapterComment.deleteMany({
    where: own('chapterComment', commentCount)
  })
  await client.postComment.deleteMany({
    where: own('postComment', commentCount)
  })
  await client.post.deleteMany({ where: own('post', DASHBOARD_POSTS.length) })
  await client.rating.deleteMany({ where: { userId: { in: readerIdList } } })
  await client.chapter.deleteMany({
    where: own('chapter', DASHBOARD_CHAPTERS.length)
  })
  await client.manga.deleteMany({
    where: own('manga', DASHBOARD_MANGAS.length)
  })
  await client.user.deleteMany({ where: { id: { in: readerIdList } } })

  // ---------------------------------------------------------------- readers
  await client.user.createMany({
    data: DASHBOARD_READERS.map(({ key, ageDays }) => ({
      id: readerIds[key],
      username: `dash_reader_${key}`,
      email: `dash.reader.${key}@e2e.test`,
      password,
      roleId: id('role', Object.keys(DASHBOARD_ACCOUNTS).indexOf('overview')),
      isVerified: true,
      createdAt: agedDate(anchor, ageDays)
    }))
  })

  // ---------------------------------------------------------------- manga, chapters, pages
  await client.manga.createMany({
    data: DASHBOARD_MANGAS.map((manga, i) => ({
      id: id('manga', i),
      name: dashboardMangaName(manga.key),
      slug: dashboardMangaSlug(manga.key),
      statusId: seedId('status', manga.status),
      userId: readerIds.amal,
      views: manga.views,
      hot: manga.hot,
      releaseDate: String(2000 + i),
      createdAt: agedDate(anchor, manga.ageDays)
    }))
  })

  await client.chapter.createMany({
    data: DASHBOARD_CHAPTERS.map((chapter, i) => ({
      id: chapterId(i),
      slug: `chapter-${chapter.number}`,
      name: chapter.name,
      number: chapter.number,
      mangaId: mangaId(chapter.manga),
      userId: readerIds.amal,
      createdAt: agedDate(anchor, chapter.ageDays)
    }))
  })

  await client.page.createMany({
    data: DASHBOARD_CHAPTERS.flatMap((chapter, i) =>
      Array.from({ length: chapter.pages }, (_, page) => ({
        chapterId: chapterId(i),
        slug: page + 1,
        image: `dash/${i}/${page + 1}.jpg`,
        createdAt: agedDate(anchor, chapter.ageDays)
      }))
    ).map((page, i) => ({ ...page, id: id('page', i) }))
  })

  // ---------------------------------------------------------------- posts and comments
  await client.post.createMany({
    data: DASHBOARD_POSTS.map((post, i) => ({
      id: postId(i),
      title: post.title,
      content: `Content of ${post.title}`,
      status: 1,
      userId: readerIds[post.author],
      mangaId: post.manga ? mangaId(post.manga) : null,
      createdAt: agedDate(anchor, post.ageDays)
    }))
  })

  for (const [i, comment] of DASHBOARD_COMMENTS.entries()) {
    const data = {
      content: comment.content,
      userId: readerIds[comment.author],
      createdAt: agedDate(anchor, comment.ageDays)
    }

    if (comment.source === 'manga') {
      await client.mangaComment.create({
        data: {
          ...data,
          id: id('mangaComment', i),
          referenceId: id('manga', comment.target)
        }
      })
    } else if (comment.source === 'chapter') {
      await client.chapterComment.create({
        data: {
          ...data,
          id: id('chapterComment', i),
          referenceId: chapterId(comment.target)
        }
      })
    } else {
      await client.postComment.create({
        data: {
          ...data,
          id: id('postComment', i),
          referenceId: postId(comment.target)
        }
      })
    }
  }

  // ---------------------------------------------------------------- engagement
  // Removed with their manga, chapter or reader above, so they are never duplicated
  const { echoRatings, echoBookmarks, echoFavorites } = DASHBOARD_ENGAGEMENT

  await client.rating.createMany({
    data: Object.entries(echoRatings).map(([reader, score], i) => ({
      id: id('rating', i),
      score,
      userId: readerIds[reader as ReaderKey],
      mangaId: echo
    }))
  })
  await client.mangaBookmark.createMany({
    data: echoBookmarks.map((reader, i) => ({
      id: id('mangaBookmark', i),
      userId: readerIds[reader],
      mangaId: echo
    }))
  })
  await client.mangaFavorite.createMany({
    data: echoFavorites.map((reader, i) => ({
      id: id('mangaFavorite', i),
      userId: readerIds[reader],
      mangaId: echo
    }))
  })
  await client.chapterBookmark.createMany({
    data: DASHBOARD_ENGAGEMENT.chapterBookmarks.map(([reader, chapter], i) => ({
      id: id('chapterBookmark', i),
      userId: readerIds[reader],
      chapterId: chapterId(chapter)
    }))
  })
  await client.chapterFavorite.createMany({
    data: DASHBOARD_ENGAGEMENT.chapterFavorites.map(([reader, chapter], i) => ({
      id: id('chapterFavorite', i),
      userId: readerIds[reader],
      chapterId: chapterId(chapter)
    }))
  })
}

main().catch(async (error) => {
  console.error('❌ Dashboard seed failed')
  console.error(error)

  await PrismaManager.getInstance()
    .disconnect()
    .catch(() => undefined)

  process.exit(1)
})
