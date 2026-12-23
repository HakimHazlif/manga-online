import { renderHook, waitFor } from '@testing-library/react';
import { ChapterApiService } from '@/features/chapter/services/chapter.api.service';
import { useRecentChapters } from '@/features/chapter/hooks/useRecentChapters';
import { useRecentComments } from '@/features/comment/hooks/useRecentComments';
import { MangaApiService } from '@/features/manga/services/manga.api.service';
import { useHotManga } from '@/features/manga/hooks/useHotManga';
import { PostApiService } from '@/features/post/services/post.api.service';
import { useRecentPosts } from '@/features/post/hooks/useRecentPosts';
import { createProvidersWrapper } from '@/__test__/utils/createProvidersWrapper';
import {
  buildManga,
  buildRecentChapter,
  buildRecentComment,
  buildRecentPost,
  dashboardStatsFixture,
  mangaStatusesFixture,
  monthlyGrowthFixture,
} from '@/__test__/utils/fakeDashboard';
import { DashboardApiService } from '../services/dashboard.api.service';
import { DASHBOARD_QUERY_KEY, GROWTH_MONTHS } from '../utils/queryKeys';
import { useAllowedPermission } from './useAllowedPermission';
import { useContentGrowth } from './useContentGrowth';
import { useDashboardStats } from './useDashboardStats';
import { useMangaStatuses } from './useMangaStatuses';
import { useTopManga } from './useTopManga';

jest.mock('./useAllowedPermission', () => ({
  useAllowedPermission: jest.fn(),
}));
jest.mock('../services/dashboard.api.service', () => ({
  DashboardApiService: {
    getStats: jest.fn(),
    getGrowth: jest.fn(),
    getRecentComments: jest.fn(),
  },
}));
jest.mock('@/features/manga/services/manga.api.service', () => ({
  MangaApiService: {
    getStatuses: jest.fn(),
    getPopular: jest.fn(),
    getHot: jest.fn(),
  },
}));
jest.mock('@/features/chapter/services/chapter.api.service', () => ({
  ChapterApiService: { getRecent: jest.fn() },
}));
jest.mock('@/features/post/services/post.api.service', () => ({
  PostApiService: { getRecent: jest.fn() },
}));

const setAllowed = (access: { isAllowed: boolean; isLoading: boolean }) =>
  jest.mocked(useAllowedPermission).mockReturnValue(access);

const renderQueryHook = <T>(hook: () => T) => {
  const { Wrapper, queryClient } = createProvidersWrapper();
  const rendered = renderHook(hook, { wrapper: Wrapper });
  return { ...rendered, queryClient };
};

type GatedQuery = {
  name: string;
  hook: () => {
    isAllowed: boolean;
    isLoading: boolean;
    isSuccess: boolean;
    data: unknown;
  };
  permission: string;
  request: jest.Mock;
  data: unknown;
  queryKey: readonly unknown[];
};

/**
 * Each permission-gated dashboard query: the hook, the permission it checks,
 * the request it must (or must not) send, and the data it resolves with.
 */
const gatedQueries: GatedQuery[] = [
  {
    name: 'useDashboardStats',
    hook: useDashboardStats,
    permission: 'read_dashboard_stats',
    request: jest.mocked(DashboardApiService.getStats),
    data: dashboardStatsFixture,
    queryKey: [DASHBOARD_QUERY_KEY, 'stats'],
  },
  {
    name: 'useContentGrowth',
    hook: useContentGrowth,
    permission: 'read_dashboard_growth',
    request: jest.mocked(DashboardApiService.getGrowth),
    data: monthlyGrowthFixture,
    queryKey: [DASHBOARD_QUERY_KEY, 'growth', GROWTH_MONTHS],
  },
  {
    name: 'useMangaStatuses',
    hook: useMangaStatuses,
    permission: 'read_manga_statuses',
    request: jest.mocked(MangaApiService.getStatuses),
    data: mangaStatusesFixture,
    queryKey: [DASHBOARD_QUERY_KEY, 'mangaStatuses'],
  },
  {
    name: 'useRecentChapters',
    hook: useRecentChapters,
    permission: 'read_recent_chapters',
    request: jest.mocked(ChapterApiService.getRecent),
    data: [buildRecentChapter()],
    queryKey: [DASHBOARD_QUERY_KEY, 'recentChapters'],
  },
  {
    name: 'useRecentComments',
    hook: useRecentComments,
    permission: 'read_recent_comments',
    request: jest.mocked(DashboardApiService.getRecentComments),
    data: [buildRecentComment()],
    queryKey: [DASHBOARD_QUERY_KEY, 'recentComments'],
  },
  {
    name: 'useRecentPosts',
    hook: useRecentPosts,
    permission: 'read_recent_posts',
    request: jest.mocked(PostApiService.getRecent),
    data: [buildRecentPost()],
    queryKey: [DASHBOARD_QUERY_KEY, 'recentPosts'],
  },
];

describe.each(gatedQueries)(
  '$name',
  ({ hook, permission, request, data, queryKey }) => {
    beforeEach(() => {
      request.mockResolvedValue(data);
    });

    test(`checks the ${permission} permission`, () => {
      setAllowed({ isAllowed: false, isLoading: false });

      renderQueryHook(hook);

      expect(useAllowedPermission).toHaveBeenCalledWith(permission);
    });

    test('sends no request when the permission is missing', async () => {
      setAllowed({ isAllowed: false, isLoading: false });

      const { result } = renderQueryHook(hook);

      expect(result.current.isAllowed).toBe(false);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeUndefined();
      expect(request).not.toHaveBeenCalled();
    });

    test('sends no request and reports loading while permissions load', () => {
      setAllowed({ isAllowed: false, isLoading: true });

      const { result } = renderQueryHook(hook);

      expect(result.current.isLoading).toBe(true);
      expect(request).not.toHaveBeenCalled();
    });

    test('fetches the data under the dashboard query key when permitted', async () => {
      setAllowed({ isAllowed: true, isLoading: false });

      const { result, queryClient } = renderQueryHook(hook);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(request).toHaveBeenCalledTimes(1);
      expect(result.current.isAllowed).toBe(true);
      expect(result.current.data).toEqual(data);
      expect(queryClient.getQueryData(queryKey)).toEqual(data);
    });
  },
);

describe('useContentGrowth', () => {
  test(`asks for the last ${GROWTH_MONTHS} months`, async () => {
    setAllowed({ isAllowed: true, isLoading: false });
    jest
      .mocked(DashboardApiService.getGrowth)
      .mockResolvedValue(monthlyGrowthFixture);

    const { result } = renderQueryHook(useContentGrowth);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(DashboardApiService.getGrowth).toHaveBeenCalledWith(GROWTH_MONTHS);
  });
});

describe('useTopManga', () => {
  test('keeps only the five most viewed manga', async () => {
    const popular = Array.from({ length: 8 }, (_, index) =>
      buildManga({ id: `manga-${index}`, name: `Manga ${index}` }),
    );
    jest.mocked(MangaApiService.getPopular).mockResolvedValue(popular);

    const { result } = renderQueryHook(useTopManga);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(popular.slice(0, 5));
  });
});

describe('useHotManga', () => {
  test('loads the hot manga under the dashboard query key', async () => {
    const hot = [buildManga({ id: 'hot-1', hot: 1 })];
    jest.mocked(MangaApiService.getHot).mockResolvedValue(hot);

    const { result, queryClient } = renderQueryHook(useHotManga);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(hot);
    expect(queryClient.getQueryData([DASHBOARD_QUERY_KEY, 'hotManga'])).toEqual(
      hot,
    );
  });
});
