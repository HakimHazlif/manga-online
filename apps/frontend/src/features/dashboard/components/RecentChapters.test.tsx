import { fireEvent, render, screen } from '@testing-library/react';
import { useRecentChapters } from '@/features/chapter/hooks/useRecentChapters';
import {
  buildManga,
  buildRecentChapter,
  minutesAgo,
} from '@/__test__/utils/fakeDashboard';
import { mockQueryHook } from '@/__test__/utils/mockQueryHook';
import RecentChapters from './RecentChapters';

jest.mock('@/features/chapter/hooks/useRecentChapters', () => ({
  useRecentChapters: jest.fn(),
}));

const chapters = [
  buildRecentChapter({
    id: 'c1',
    slug: 'chapter-1100',
    number: '1100',
    name: 'العودة',
    createdAt: minutesAgo(5),
    manga: buildManga({ name: 'One Piece', slug: 'one-piece' }),
  }),
  buildRecentChapter({
    id: 'c2',
    slug: 'chapter-700',
    number: '700',
    name: '',
    createdAt: minutesAgo(3 * 60),
    manga: buildManga({ id: 'm2', name: 'Naruto', slug: 'naruto' }),
  }),
];

describe('RecentChapters', () => {
  test('renders nothing without the read_recent_chapters permission', () => {
    mockQueryHook(useRecentChapters, { isAllowed: false, data: chapters });

    const { container } = render(<RecentChapters />);

    expect(container).toBeEmptyDOMElement();
  });

  test('shows a loading status while the chapters load', () => {
    mockQueryHook(useRecentChapters, { isAllowed: true, isLoading: true });

    render(<RecentChapters />);

    expect(
      screen.getByRole('status', { name: 'جار التحميل' }),
    ).toBeInTheDocument();
  });

  test('shows a retryable error when the chapters fail to load', () => {
    const { refetch } = mockQueryHook(useRecentChapters, {
      isAllowed: true,
      isError: true,
    });

    render(<RecentChapters />);

    fireEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  test('shows an empty message when there are no chapters', () => {
    mockQueryHook(useRecentChapters, { isAllowed: true, data: [] });

    render(<RecentChapters />);

    expect(screen.getByText('لا توجد بيانات بعد')).toBeInTheDocument();
  });

  describe('with chapters', () => {
    beforeEach(() => {
      mockQueryHook(useRecentChapters, { isAllowed: true, data: chapters });
    });

    test('shows the number, manga, title and age of each chapter', () => {
      render(<RecentChapters />);

      const items = screen.getAllByRole('listitem');
      expect(items).toHaveLength(2);

      expect(items[0]).toHaveTextContent('#1100');
      expect(items[0]).toHaveTextContent('One Piece');
      expect(items[0]).toHaveTextContent('العودة');
      expect(items[0]).toHaveTextContent('منذ 5 دقائق');

      expect(items[1]).toHaveTextContent('#700');
      expect(items[1]).toHaveTextContent('Naruto');
      expect(items[1]).toHaveTextContent('منذ 3 ساعات');
    });

    test('falls back to the chapter number when the chapter has no title', () => {
      render(<RecentChapters />);

      expect(screen.getAllByRole('listitem')[1]).toHaveTextContent('الفصل 700');
    });

    test('links each chapter to its first page', () => {
      render(<RecentChapters />);

      expect(
        screen.getAllByRole('link').map((link) => link.getAttribute('href')),
      ).toEqual([
        '/manga/one-piece/chapter-1100/1',
        '/manga/naruto/chapter-700/1',
      ]);
    });
  });
});
