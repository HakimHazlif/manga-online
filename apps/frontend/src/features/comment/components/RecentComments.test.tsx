import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { buildRecentComment, minutesAgo } from '@/__test__/utils/fakeDashboard';
import { mockQueryHook } from '@/__test__/utils/mockQueryHook';
import { createTestStore } from '@/__test__/utils/testStore';
import { CommentSource } from '@manga-online/contracts';
import { useRecentComments } from '../hooks/useRecentComments';
import RecentComments from './RecentComments';

jest.mock('../hooks/useRecentComments', () => ({
  useRecentComments: jest.fn(),
}));

const renderComments = () =>
  render(
    <Provider store={createTestStore()}>
      <RecentComments />
    </Provider>,
  );

const comments = [
  buildRecentComment({
    id: 'c1',
    content: 'فصل رائع!',
    source: CommentSource.MANGA,
    createdAt: minutesAgo(5),
    user: { id: 'u1', username: 'reader', email: null, avatar: null },
  }),
  buildRecentComment({
    id: 'c2',
    content: 'متى الفصل القادم؟',
    source: CommentSource.CHAPTER,
    createdAt: minutesAgo(60 * 24),
    user: { id: 'u2', username: 'fan', email: null, avatar: null },
  }),
  buildRecentComment({
    id: 'c3',
    content: 'أتفق تماماً',
    source: CommentSource.POST,
    createdAt: minutesAgo(30),
    user: { id: 'u3', username: 'critic', email: null, avatar: null },
  }),
];

describe('RecentComments', () => {
  test('renders nothing without the read_recent_comments permission', () => {
    mockQueryHook(useRecentComments, { isAllowed: false, data: comments });

    const { container } = renderComments();

    expect(container).toBeEmptyDOMElement();
  });

  test('shows a loading status while the comments load', () => {
    mockQueryHook(useRecentComments, { isAllowed: true, isLoading: true });

    renderComments();

    expect(
      screen.getByRole('heading', { name: 'أحدث التعليقات' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('status', { name: 'جار التحميل' }),
    ).toBeInTheDocument();
  });

  test('shows a retryable error when the comments fail to load', () => {
    const { refetch } = mockQueryHook(useRecentComments, {
      isAllowed: true,
      isError: true,
    });

    renderComments();

    fireEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  test('shows an empty message when there are no comments', () => {
    mockQueryHook(useRecentComments, { isAllowed: true, data: [] });

    renderComments();

    expect(screen.getByText('لا توجد بيانات بعد')).toBeInTheDocument();
  });

  test('shows the author, source, age and content of each comment', () => {
    mockQueryHook(useRecentComments, { isAllowed: true, data: comments });

    renderComments();

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);

    [
      ['reader', 'مانجا', 'منذ 5 دقائق', 'فصل رائع!'],
      ['fan', 'فصل', 'منذ 1 يوم', 'متى الفصل القادم؟'],
      ['critic', 'منشور', 'منذ 30 دقيقة', 'أتفق تماماً'],
    ].forEach((parts, index) => {
      parts.forEach((part) => expect(items[index]).toHaveTextContent(part));
    });
  });

  test('renders comment content as text, never as markup', () => {
    mockQueryHook(useRecentComments, {
      isAllowed: true,
      data: [buildRecentComment({ content: '<img src=x onerror="alert(1)">' })],
    });

    renderComments();

    expect(
      screen.getByText('<img src=x onerror="alert(1)">'),
    ).toBeInTheDocument();
    expect(document.querySelector('img[onerror]')).toBeNull();
  });
});
