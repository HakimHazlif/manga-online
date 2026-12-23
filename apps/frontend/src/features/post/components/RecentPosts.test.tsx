import { fireEvent, render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { buildRecentPost, minutesAgo } from '@/__test__/utils/fakeDashboard';
import { mockQueryHook } from '@/__test__/utils/mockQueryHook';
import { createTestStore } from '@/__test__/utils/testStore';
import { formatFullNumber } from '@/lib/number.helpers';
import { useRecentPosts } from '../hooks/useRecentPosts';
import RecentPosts from './RecentPosts';

jest.mock('../hooks/useRecentPosts', () => ({
  useRecentPosts: jest.fn(),
}));

const renderPosts = () =>
  render(
    <Provider store={createTestStore()}>
      <RecentPosts />
    </Provider>,
  );

const posts = [
  buildRecentPost({
    id: 'p1',
    title: 'نظرية حول نهاية القصة',
    createdAt: minutesAgo(180).toISOString(),
    user: { id: 'u1', username: 'writer', avatar: null },
    manga: { name: 'One Piece', slug: 'one-piece' },
    commentsCount: 1500,
  }),
  buildRecentPost({
    id: 'p2',
    title: 'ترحيب بالأعضاء الجدد',
    createdAt: minutesAgo(10).toISOString(),
    user: { id: 'u2', username: 'moderator', avatar: null },
    manga: null,
    commentsCount: 0,
  }),
];

describe('RecentPosts', () => {
  test('renders nothing without the read_recent_posts permission', () => {
    mockQueryHook(useRecentPosts, { isAllowed: false, data: posts });

    const { container } = renderPosts();

    expect(container).toBeEmptyDOMElement();
  });

  test('shows a loading status while the posts load', () => {
    mockQueryHook(useRecentPosts, { isAllowed: true, isLoading: true });

    renderPosts();

    expect(
      screen.getByRole('heading', { name: 'أحدث المنشورات' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('status', { name: 'جار التحميل' }),
    ).toBeInTheDocument();
  });

  test('shows a retryable error when the posts fail to load', () => {
    const { refetch } = mockQueryHook(useRecentPosts, {
      isAllowed: true,
      isError: true,
    });

    renderPosts();

    fireEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  test('shows an empty message when there are no posts', () => {
    mockQueryHook(useRecentPosts, { isAllowed: true, data: [] });

    renderPosts();

    expect(screen.getByText('لا توجد بيانات بعد')).toBeInTheDocument();
  });

  describe('with posts', () => {
    beforeEach(() => {
      mockQueryHook(useRecentPosts, { isAllowed: true, data: posts });
    });

    test('shows the author, age, title and comment count of each post', () => {
      renderPosts();

      const items = screen.getAllByRole('listitem');
      expect(items).toHaveLength(2);

      expect(items[0]).toHaveTextContent('writer');
      expect(items[0]).toHaveTextContent('منذ 3 ساعات');
      expect(
        within(items[0]).getByRole('heading', { level: 3 }),
      ).toHaveTextContent('نظرية حول نهاية القصة');
      expect(items[0]).toHaveTextContent(`${formatFullNumber(1500)}تعليق`);

      expect(items[1]).toHaveTextContent('moderator');
      expect(items[1]).toHaveTextContent('منذ 10 دقائق');
      expect(items[1]).toHaveTextContent('0تعليق');
    });

    test('links a post to its manga only when it has one', () => {
      renderPosts();

      const [withManga, withoutManga] = screen.getAllByRole('listitem');
      expect(
        within(withManga).getByRole('link', { name: 'One Piece' }),
      ).toHaveAttribute('href', '/manga/one-piece/sub/chapters');
      expect(within(withoutManga).queryByRole('link')).not.toBeInTheDocument();
    });
  });
});
