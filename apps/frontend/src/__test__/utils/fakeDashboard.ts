import { Chapter } from '@/features/chapter/types/chapter';
import { RecentComment } from '@/features/comment/types/recentComments';
import { CommentSource, CommentStatus } from '@/features/comment/enums/enums';
import {
  DashboardStats,
  MonthlyGrowth,
} from '@/features/dashboard/types/dashboard';
import { Manga, MangaStatus } from '@/features/manga/types/manga';
import { Permission } from '@/features/permission/types/permission';
import { RecentPost } from '@/features/post/types/post';

const FIXED_DATE = new Date('2026-01-01T00:00:00.000Z');

/** A date that lies `minutes` minutes before the current time. */
export const minutesAgo = (minutes: number): Date =>
  new Date(Date.now() - minutes * 60 * 1000);

export const buildPermissions = (...names: string[]): Permission[] =>
  names.map((name) => ({ id: `perm-${name}`, displayName: name, name }));

export const buildManga = (overrides: Partial<Manga> = {}): Manga => ({
  id: 'manga-1',
  name: 'One Piece',
  slug: 'one-piece',
  statusId: 'status-1',
  author: 'Eiichiro Oda',
  otherNames: null,
  releaseDate: '1997',
  summary: '',
  cover: null,
  hot: null,
  caution: 0,
  views: 0,
  bulkStatus: null,
  artist: null,
  typeId: 'type-1',
  userId: 'user-1',
  createdAt: FIXED_DATE,
  updatedAt: FIXED_DATE,
  ...overrides,
});

export const dashboardStatsFixture: DashboardStats = {
  manga: { total: 1200, recent: 12 },
  chapters: { total: 48300, recent: 1520 },
  pages: { total: 2500000, recent: 30500 },
  users: { total: 980, recent: 0 },
  views: 3400000,
  comments: 15000,
  favorites: 820,
  bookmarks: 1000,
  rating: { average: 4.26, count: 1234 },
};

export const monthlyGrowthFixture: MonthlyGrowth[] = [
  { month: '2026-07', manga: 2, chapters: 40, users: 10 },
  { month: '2026-08', manga: 4, chapters: 80, users: 0 },
  { month: '2026-09', manga: 1, chapters: 20, users: 5 },
  { month: '2026-10', manga: 0, chapters: 1000, users: 15 },
  { month: '2026-11', manga: 3, chapters: 60, users: 20 },
  { month: '2026-12', manga: 2, chapters: 300, users: 50 },
];

export type MangaStatusCount = MangaStatus & { mangaCount: number };

export const mangaStatusesFixture: MangaStatusCount[] = [
  {
    id: 'status-1',
    label: 'مستمر',
    mangaCount: 6,
    createdAt: FIXED_DATE,
    updatedAt: FIXED_DATE,
  },
  {
    id: 'status-2',
    label: 'مكتمل',
    mangaCount: 3,
    createdAt: FIXED_DATE,
    updatedAt: FIXED_DATE,
  },
  {
    id: 'status-3',
    label: 'متوقف',
    mangaCount: 1,
    createdAt: FIXED_DATE,
    updatedAt: FIXED_DATE,
  },
];

export type RecentChapter = Chapter & { manga: Manga };

export const buildRecentChapter = (
  overrides: Partial<RecentChapter> = {},
): RecentChapter => ({
  id: 'chapter-1',
  slug: 'chapter-1100',
  name: 'العودة',
  number: '1100',
  volume: null,
  views: 0,
  mangaId: 'manga-1',
  userId: 'user-1',
  createdAt: minutesAgo(5),
  updatedAt: FIXED_DATE,
  manga: buildManga(),
  ...overrides,
});

export const buildRecentComment = (
  overrides: Partial<RecentComment> = {},
): RecentComment => ({
  id: 'comment-1',
  content: 'فصل رائع!',
  status: CommentStatus.active,
  userId: 'user-2',
  parentId: null,
  referenceId: 'manga-1',
  createdAt: minutesAgo(5),
  updatedAt: FIXED_DATE,
  source: CommentSource.MANGA,
  user: {
    id: 'user-2',
    username: 'reader',
    email: null,
    avatar: null,
  },
  images: [],
  ...overrides,
});

export const buildRecentPost = (
  overrides: Partial<RecentPost> = {},
): RecentPost => ({
  id: 'post-1',
  title: 'نظرية حول نهاية القصة',
  createdAt: minutesAgo(180).toISOString(),
  user: { id: 'user-3', username: 'writer', avatar: null },
  manga: { name: 'One Piece', slug: 'one-piece' },
  commentsCount: 1500,
  ...overrides,
});
