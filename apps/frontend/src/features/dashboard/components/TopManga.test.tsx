import { fireEvent, render, screen, within } from '@testing-library/react';
import { buildManga } from '@/__test__/utils/fakeDashboard';
import { mockQueryHook } from '@/__test__/utils/mockQueryHook';
import { useTopManga } from '../hooks/useTopManga';
import TopManga from './TopManga';

jest.mock('../hooks/useTopManga', () => ({
  useTopManga: jest.fn(),
}));

const topManga = [
  buildManga({
    id: 'm1',
    name: 'One Piece',
    slug: 'one-piece',
    views: 3400000,
  }),
  buildManga({ id: 'm2', name: 'Naruto', slug: 'naruto', views: 15000 }),
  buildManga({ id: 'm3', name: 'Bleach', slug: 'bleach', views: 820 }),
];

describe('TopManga', () => {
  test('shows a loading status while the ranking loads', () => {
    mockQueryHook(useTopManga, { isLoading: true });

    render(<TopManga />);

    expect(
      screen.getByRole('heading', { name: 'الأكثر مشاهدة' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('status', { name: 'جار التحميل' }),
    ).toBeInTheDocument();
  });

  test('shows a retryable error when the ranking fails to load', () => {
    const { refetch } = mockQueryHook(useTopManga, { isError: true });

    render(<TopManga />);

    fireEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  test('shows an empty message when there is no manga', () => {
    mockQueryHook(useTopManga, { data: [] });

    render(<TopManga />);

    expect(screen.getByText('لا توجد بيانات بعد')).toBeInTheDocument();
  });

  test('ranks the manga in order with their compact view counts', () => {
    mockQueryHook(useTopManga, { data: topManga });

    render(<TopManga />);

    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(3);

    [
      ['1', 'One Piece', '3.4M'],
      ['2', 'Naruto', '15K'],
      ['3', 'Bleach', '820'],
    ].forEach(([rank, name, views], index) => {
      expect(items[index]).toHaveTextContent(`${rank}${name}${views}مشاهدة`);
    });
  });

  test('highlights the first rank only', () => {
    mockQueryHook(useTopManga, { data: topManga });

    render(<TopManga />);

    const ranks = screen
      .getAllByRole('listitem')
      .map((item) => within(item).getByText(/^\d$/));
    expect(ranks[0]).toHaveClass('bg-primary-500');
    expect(ranks[1]).not.toHaveClass('bg-primary-500');
  });

  test('links each manga to its chapters', () => {
    mockQueryHook(useTopManga, { data: topManga });

    render(<TopManga />);

    expect(
      screen.getAllByRole('link').map((link) => link.getAttribute('href')),
    ).toEqual([
      '/manga/one-piece/sub/chapters',
      '/manga/naruto/sub/chapters',
      '/manga/bleach/sub/chapters',
    ]);
  });
});
