import { render, screen } from '@testing-library/react';
import DashboardPage from './page';

jest.mock('@/features/dashboard/components/DashboardWelcome', () => ({
  __esModule: true,
  default: () => <div data-testid="section">DashboardWelcome</div>,
}));
jest.mock('@/features/dashboard/components/StatsOverview', () => ({
  __esModule: true,
  default: () => <div data-testid="section">StatsOverview</div>,
}));
jest.mock('@/features/manga/components/HotManga', () => ({
  __esModule: true,
  default: () => <div data-testid="section">HotManga</div>,
}));
jest.mock('@/features/dashboard/components/ContentGrowth', () => ({
  __esModule: true,
  default: () => <div data-testid="section">ContentGrowth</div>,
}));
jest.mock('@/features/dashboard/components/TopManga', () => ({
  __esModule: true,
  default: () => <div data-testid="section">TopManga</div>,
}));
jest.mock('@/features/dashboard/components/MangaStatusBreakdown', () => ({
  __esModule: true,
  default: () => <div data-testid="section">MangaStatusBreakdown</div>,
}));
jest.mock('@/features/dashboard/components/RecentChapters', () => ({
  __esModule: true,
  default: () => <div data-testid="section">RecentChapters</div>,
}));
jest.mock('@/features/comment/components/RecentComments', () => ({
  __esModule: true,
  default: () => <div data-testid="section">RecentComments</div>,
}));
jest.mock('@/features/post/components/RecentPosts', () => ({
  __esModule: true,
  default: () => <div data-testid="section">RecentPosts</div>,
}));

describe('DashboardPage', () => {
  test('composes every overview section in order', () => {
    render(<DashboardPage />);

    expect(
      screen.getAllByTestId('section').map((section) => section.textContent),
    ).toEqual([
      'DashboardWelcome',
      'StatsOverview',
      'HotManga',
      'ContentGrowth',
      'TopManga',
      'MangaStatusBreakdown',
      'RecentChapters',
      'RecentComments',
      'RecentPosts',
    ]);
  });
});
