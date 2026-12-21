/**
 * Data of the dashboard scenarios (frontend E2E tests of `/dashboard`).
 *
 * It is a separate layer on top of the base seed, so the backend specs keep
 * seeing exactly the rows of `seed.constants.ts`.
 *
 * The frontend mirrors these values in `cypress/fixtures/dashboard.ts`:
 * change both together.
 *
 * Unlike the base seed (fixed dates in 2024), dated rows are placed relative to
 * an "anchor" (normally: now), because the dashboard shows the last 30 days, the
 * last months and "x days ago". Every `ageDays` row is `ageDays` days and ONE
 * hour old, so its label stays the same for the 23 hours after seeding.
 */

/** Offset of dashboard ids, far above every id of the base seed. */
export const DASHBOARD_ID_OFFSET = 1000

const HOUR = 3_600_000

export const agedDate = (anchor: Date, ageDays: number): Date =>
  new Date(anchor.getTime() - ageDays * 24 * HOUR - HOUR)

// ---------------------------------------------------------------- accounts

const SECTIONS = [
  'read_dashboard_stats',
  'read_dashboard_growth',
  'read_manga_statuses',
  'read_recent_comments',
  'read_recent_chapters',
  'read_recent_posts'
]

/** One role per account, so a permission change never leaks into another one. */
export const DASHBOARD_ACCOUNTS: Record<string, string[]> = {
  full: [
    'view_dashboard',
    ...SECTIONS,
    'manage_manga',
    'manage_hot_manga',
    'manage_chapters',
    'manage_categories',
    'manage_category_list',
    'manage_comictypes',
    'manage_users'
  ],
  overview: ['view_dashboard'],
  stats: ['view_dashboard', 'read_dashboard_stats'],
  growth: ['view_dashboard', 'read_dashboard_growth'],
  statuses: ['view_dashboard', 'read_manga_statuses'],
  comments: ['view_dashboard', 'read_recent_comments'],
  chapters: ['view_dashboard', 'read_recent_chapters'],
  posts: ['view_dashboard', 'read_recent_posts'],
  manager: ['view_dashboard', 'manage_manga', 'manage_chapters'],
  curator: [
    'view_dashboard',
    'manage_hot_manga',
    'manage_categories',
    'manage_category_list',
    'manage_comictypes'
  ],
  /** has section and page permissions, but NOT `view_dashboard` */
  blocked: ['manage_manga', 'read_dashboard_stats', 'read_recent_posts']
}

/** Sign-up dates far in the past: accounts never count as "recent" users. */
export const DASHBOARD_ACCOUNT_DATE = new Date(Date.UTC(2024, 1, 1))

/** Authors of the comments and posts; their sign-ups feed "recent users". */
export const DASHBOARD_READERS = [
  { key: 'amal', ageDays: 5 },
  { key: 'badr', ageDays: 12 },
  { key: 'chama', ageDays: 50 }
] as const

export type ReaderKey = (typeof DASHBOARD_READERS)[number]['key']

// ---------------------------------------------------------------- manga

/**
 * `status` is the 1-based position in SEED_STATUSES. The order by views is deliberately the
 * reverse of the order by date.
 */
export const DASHBOARD_MANGAS = [
  { key: 'alpha', status: 1, ageDays: 100, views: 12500, hot: true },
  { key: 'bravo', status: 1, ageDays: 70, views: 9000, hot: false },
  { key: 'charlie', status: 1, ageDays: 45, views: 5200, hot: true },
  { key: 'delta', status: 2, ageDays: 20, views: 900, hot: false },
  { key: 'echo', status: 2, ageDays: 10, views: 350, hot: true },
  { key: 'foxtrot', status: 3, ageDays: 6, views: 40, hot: false }
] as const

export type MangaKey = (typeof DASHBOARD_MANGAS)[number]['key']

export const dashboardMangaName = (key: string) =>
  `Dash ${key[0].toUpperCase()}${key.slice(1)}`
export const dashboardMangaSlug = (key: string) => `dash-${key}`

// ---------------------------------------------------------------- chapters, posts, comments

/** Newest first. The five newest are shown; the rest must not be. */
export const DASHBOARD_CHAPTERS = [
  { manga: 'delta', number: 12, name: 'The Gate', ageDays: 1, pages: 3 },
  { manga: 'echo', number: 3, name: null, ageDays: 2, pages: 2 },
  { manga: 'charlie', number: 7, name: 'Night Market', ageDays: 3, pages: 0 },
  { manga: 'foxtrot', number: 1, name: 'First Light', ageDays: 4, pages: 0 },
  { manga: 'echo', number: 2, name: 'Undertow', ageDays: 5, pages: 0 },
  { manga: 'bravo', number: 40, name: 'Sixth Newest', ageDays: 8, pages: 0 },
  { manga: 'alpha', number: 100, name: 'Centennial', ageDays: 40, pages: 2 },
  { manga: 'alpha', number: 99, name: 'Prelude', ageDays: 75, pages: 0 }
] as const

/** Newest first. */
export const DASHBOARD_POSTS = [
  {
    title: 'Theories about the gate',
    author: 'amal',
    manga: 'delta',
    ageDays: 1
  },
  { title: 'My winter reading list', author: 'badr', manga: null, ageDays: 2 },
  {
    title: 'Echo art appreciation',
    author: 'chama',
    manga: 'echo',
    ageDays: 3
  },
  { title: 'Night market recap', author: 'amal', manga: 'charlie', ageDays: 4 },
  {
    title: 'Where to start with Alpha',
    author: 'badr',
    manga: 'alpha',
    ageDays: 5
  },
  { title: 'Sixth newest post', author: 'chama', manga: null, ageDays: 7 }
] as const

/**
 * `target` is an index: of DASHBOARD_MANGAS, DASHBOARD_CHAPTERS or
 * DASHBOARD_POSTS, according to `source`.
 */
export const DASHBOARD_COMMENTS = [
  {
    source: 'manga',
    target: 3,
    author: 'amal',
    ageDays: 1,
    content: 'The new arc is excellent'
  },
  {
    source: 'chapter',
    target: 1,
    author: 'badr',
    ageDays: 2,
    content: 'That last page surprised me'
  },
  {
    source: 'post',
    target: 0,
    author: 'chama',
    ageDays: 3,
    content: 'I agree with this theory'
  },
  {
    source: 'manga',
    target: 4,
    author: 'badr',
    ageDays: 4,
    content: 'The art keeps improving'
  },
  {
    source: 'chapter',
    target: 0,
    author: 'amal',
    ageDays: 5,
    content: 'Waiting for the next one'
  },
  {
    source: 'post',
    target: 0,
    author: 'chama',
    ageDays: 6,
    content: 'Sixth newest comment'
  },
  {
    source: 'post',
    target: 1,
    author: 'amal',
    ageDays: 35,
    content: 'An old post comment'
  },
  {
    source: 'manga',
    target: 0,
    author: 'chama',
    ageDays: 40,
    content: 'An old manga comment'
  }
] as const

// ---------------------------------------------------------------- engagement

export const DASHBOARD_ENGAGEMENT = {
  /** ratings of Dash Echo */
  echoRatings: { amal: 5, badr: 5, chama: 4 },
  echoBookmarks: ['amal', 'badr'],
  echoFavorites: ['amal'],
  /** [reader, index of DASHBOARD_CHAPTERS] */
  chapterBookmarks: [['chama', 0]],
  chapterFavorites: [
    ['amal', 0],
    ['badr', 1]
  ]
} as const
