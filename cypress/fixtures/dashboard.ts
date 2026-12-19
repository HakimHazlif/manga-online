/**
 * What the dashboard must show for the backend seed
 * `src/seed/e2e/dashboard.constants.ts` (on top of the base e2e seed).
 * Change both together.
 */

export const PASSWORD = 'Password123!';

export const ACCOUNTS = {
  full: 'dash.full@e2e.test',
  overview: 'dash.overview@e2e.test',
  stats: 'dash.stats@e2e.test',
  growth: 'dash.growth@e2e.test',
  statuses: 'dash.statuses@e2e.test',
  comments: 'dash.comments@e2e.test',
  chapters: 'dash.chapters@e2e.test',
  posts: 'dash.posts@e2e.test',
  manager: 'dash.manager@e2e.test',
  curator: 'dash.curator@e2e.test',
  /** holds page and section permissions, but not `view_dashboard` */
  blocked: 'dash.blocked@e2e.test',
  /** base seed user without any permission */
  regular: 'seed.regular@e2e.test',
} as const;

export type Account = keyof typeof ACCOUNTS;

// ---------------------------------------------------------------- sections

/** In the order the page renders them. `stats` has no heading. */
export const SECTION_TITLES = {
  hot: 'المانجا الساخنة',
  growth: 'النمو الشهري',
  top: 'الأكثر مشاهدة',
  statuses: 'حالة المانجا',
  chapters: 'أحدث الفصول',
  comments: 'أحدث التعليقات',
  posts: 'أحدث المنشورات',
} as const;

export type Section = keyof typeof SECTION_TITLES | 'stats';

/** API paths of the permission-gated sections. */
export const GATED_ENDPOINTS = {
  stats: '/dashboard/stats',
  growth: '/dashboard/growth?months=6',
  statuses: '/manga/statuses',
  chapters: '/chapters/recent',
  comments: '/dashboard/recent-comments',
  posts: '/posts/recent',
} as const;

export type GatedSection = keyof typeof GATED_ENDPOINTS;

/** `hot` and `top` have no permission of their own. */
export const SECTIONS_OF: Record<string, Section[]> = {
  full: [
    'stats',
    'hot',
    'growth',
    'top',
    'statuses',
    'chapters',
    'comments',
    'posts',
  ],
  overview: ['hot', 'top'],
  stats: ['stats', 'hot', 'top'],
  growth: ['hot', 'growth', 'top'],
  statuses: ['hot', 'top', 'statuses'],
  chapters: ['hot', 'top', 'chapters'],
  comments: ['hot', 'top', 'comments'],
  posts: ['hot', 'top', 'posts'],
  manager: ['hot', 'top'],
  curator: ['hot', 'top'],
};

// ---------------------------------------------------------------- navigation

export const NAV = {
  overview: { label: 'نظرة عامة', href: '/dashboard' },
  manga: { label: 'المانجا', href: '/dashboard/manga' },
  hotManga: { label: 'المانجا الساخنة', href: '/dashboard/hot-manga' },
  chapters: { label: 'الفصول', href: '/dashboard/chapters' },
  categories: { label: 'التصنيفات', href: '/dashboard/categories' },
  comictypes: { label: 'أنواع المانجا', href: '/dashboard/comictypes' },
} as const;

/** Shown as disabled "coming soon" entries, without a link. */
export const COMING_SOON = ['الصفحات', 'المستخدمون'];

export const NAV_OF: Record<string, (keyof typeof NAV)[]> = {
  full: [
    'overview',
    'manga',
    'hotManga',
    'chapters',
    'categories',
    'comictypes',
  ],
  manager: ['overview', 'manga', 'chapters'],
  curator: ['overview', 'hotManga', 'categories', 'comictypes'],
  overview: ['overview'],
};

/** Every protected route that exists, including `users` (no sidebar link). */
export const PROTECTED_ROUTES = [
  '/dashboard/manga',
  '/dashboard/hot-manga',
  '/dashboard/chapters',
  '/dashboard/categories',
  '/dashboard/comictypes',
  '/dashboard/users',
];

export const ALLOWED_ROUTES: Record<string, string[]> = {
  full: PROTECTED_ROUTES,
  manager: ['/dashboard/manga', '/dashboard/chapters'],
  curator: [
    '/dashboard/hot-manga',
    '/dashboard/categories',
    '/dashboard/comictypes',
  ],
  overview: [],
};

// ---------------------------------------------------------------- data

const mangaId = (n: number) =>
  `00000009-0000-4000-8000-${(1000 + n).toString(16).padStart(12, '0')}`;

/** Newest first: the order of the hot list. Base manga 10..60 are hot too. */
export const HOT_MANGA = [
  {
    name: 'Dash Echo',
    slug: 'dash-echo',
    id: mangaId(5),
    year: '2004',
    rating: '4.67',
    bookmarks: '2',
    favorites: '1',
  },
  {
    name: 'Dash Charlie',
    slug: 'dash-charlie',
    id: mangaId(3),
    year: '2002',
    rating: '0',
    bookmarks: '0',
    favorites: '0',
  },
  {
    name: 'Dash Alpha',
    slug: 'dash-alpha',
    id: mangaId(1),
    year: '2000',
    rating: '0',
    bookmarks: '0',
    favorites: '0',
  },
];

export const BASE_HOT_MANGA_NAMES = [60, 50, 40, 30, 20, 10].map(
  (n) => `Seed Manga ${n}`,
);

/** Five most viewed; `Dash Foxtrot` (the newest) is sixth and must be absent. */
export const TOP_MANGA = [
  { name: 'Dash Alpha', slug: 'dash-alpha', views: '12.5K' },
  { name: 'Dash Bravo', slug: 'dash-bravo', views: '9K' },
  { name: 'Dash Charlie', slug: 'dash-charlie', views: '5.2K' },
  { name: 'Dash Delta', slug: 'dash-delta', views: '900' },
  { name: 'Dash Echo', slug: 'dash-echo', views: '350' },
];

/** 60 base manga (15 per status) + 6 dashboard manga. */
export const STATUSES = [
  { label: 'Ongoing', count: '18', share: '27%' },
  { label: 'Completed', count: '17', share: '26%' },
  { label: 'Hiatus', count: '16', share: '24%' },
  { label: 'Cancelled', count: '15', share: '23%' },
];

export const AGO: Record<number, string> = {
  1: 'منذ 1 يوم',
  2: 'منذ يومين',
  3: 'منذ 3 أيام',
  4: 'منذ 4 أيام',
  5: 'منذ 5 أيام',
};

export const RECENT_CHAPTERS = [
  {
    manga: 'Dash Delta',
    slug: 'dash-delta',
    number: 12,
    title: 'The Gate',
    days: 1,
  },
  {
    manga: 'Dash Echo',
    slug: 'dash-echo',
    number: 3,
    title: 'الفصل 3',
    days: 2,
  },
  {
    manga: 'Dash Charlie',
    slug: 'dash-charlie',
    number: 7,
    title: 'Night Market',
    days: 3,
  },
  {
    manga: 'Dash Foxtrot',
    slug: 'dash-foxtrot',
    number: 1,
    title: 'First Light',
    days: 4,
  },
  {
    manga: 'Dash Echo',
    slug: 'dash-echo',
    number: 2,
    title: 'Undertow',
    days: 5,
  },
];

export const RECENT_COMMENTS = [
  {
    user: 'dash_reader_amal',
    source: 'مانجا',
    content: 'The new arc is excellent',
    days: 1,
  },
  {
    user: 'dash_reader_badr',
    source: 'فصل',
    content: 'That last page surprised me',
    days: 2,
  },
  {
    user: 'dash_reader_chama',
    source: 'منشور',
    content: 'I agree with this theory',
    days: 3,
  },
  {
    user: 'dash_reader_badr',
    source: 'مانجا',
    content: 'The art keeps improving',
    days: 4,
  },
  {
    user: 'dash_reader_amal',
    source: 'فصل',
    content: 'Waiting for the next one',
    days: 5,
  },
];

export const RECENT_POSTS = [
  {
    title: 'Theories about the gate',
    user: 'dash_reader_amal',
    manga: 'Dash Delta',
    comments: '2',
    days: 1,
  },
  {
    title: 'My winter reading list',
    user: 'dash_reader_badr',
    manga: null,
    comments: '1',
    days: 2,
  },
  {
    title: 'Echo art appreciation',
    user: 'dash_reader_chama',
    manga: 'Dash Echo',
    comments: '0',
    days: 3,
  },
  {
    title: 'Night market recap',
    user: 'dash_reader_amal',
    manga: 'Dash Charlie',
    comments: '0',
    days: 4,
  },
  {
    title: 'Where to start with Alpha',
    user: 'dash_reader_badr',
    manga: 'Dash Alpha',
    comments: '0',
    days: 5,
  },
];

/** `total` of base + dashboard rows; `recent` = created in the last 30 days. */
export const STAT_CARDS = [
  { label: 'المانجا', total: '66', recent: '+3' },
  { label: 'الفصول', total: '186', recent: '+6' },
  { label: 'الصفحات', total: '541', recent: '+5' },
  { label: 'المستخدمون', total: '69', recent: '+2' },
];

export const ENGAGEMENT = [
  { label: 'المشاهدات', shown: '28.0K', exact: '27,990' },
  { label: 'التعليقات', shown: '8', exact: '8' },
  { label: 'المفضلة', shown: '6', exact: '6' },
  { label: 'العلامات المرجعية', shown: '8', exact: '8' },
];

export const RATING = { average: '3.4', count: '(13 تقييم)' };

/** Ages in days of the rows the growth chart counts (base rows are from 2024). */
export const GROWTH_AGES = {
  manga: [100, 70, 45, 20, 10, 6],
  chapters: [1, 2, 3, 4, 5, 8, 40, 75],
  users: [5, 12, 50],
};
