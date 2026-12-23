import { fireEvent, render, screen } from '@testing-library/react';
import { mangaStatusesFixture } from '@/__test__/utils/fakeDashboard';
import { mockQueryHook } from '@/__test__/utils/mockQueryHook';
import { useMangaStatuses } from '../hooks/useMangaStatuses';
import MangaStatusBreakdown from './MangaStatusBreakdown';

jest.mock('../hooks/useMangaStatuses', () => ({
  useMangaStatuses: jest.fn(),
}));

const shareBarOf = (item: HTMLElement) =>
  item.querySelector('[aria-hidden="true"] > div');

describe('MangaStatusBreakdown', () => {
  test('renders nothing without the read_manga_statuses permission', () => {
    mockQueryHook(useMangaStatuses, {
      isAllowed: false,
      data: mangaStatusesFixture,
    });

    const { container } = render(<MangaStatusBreakdown />);

    expect(container).toBeEmptyDOMElement();
  });

  test('shows a loading status while the statuses load', () => {
    mockQueryHook(useMangaStatuses, { isAllowed: true, isLoading: true });

    render(<MangaStatusBreakdown />);

    expect(
      screen.getByRole('status', { name: 'جار التحميل' }),
    ).toBeInTheDocument();
  });

  test('shows a retryable error when the statuses fail to load', () => {
    const { refetch } = mockQueryHook(useMangaStatuses, {
      isAllowed: true,
      isError: true,
    });

    render(<MangaStatusBreakdown />);

    fireEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  test('shows an empty message when no manga has a status', () => {
    mockQueryHook(useMangaStatuses, {
      isAllowed: true,
      data: mangaStatusesFixture.map((status) => ({
        ...status,
        mangaCount: 0,
      })),
    });

    render(<MangaStatusBreakdown />);

    expect(screen.getByText('لا توجد بيانات بعد')).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  test('shows each status with its count and share of all manga', () => {
    mockQueryHook(useMangaStatuses, {
      isAllowed: true,
      data: mangaStatusesFixture,
    });

    render(<MangaStatusBreakdown />);

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);

    [
      ['مستمر', '6', '60%'],
      ['مكتمل', '3', '30%'],
      ['متوقف', '1', '10%'],
    ].forEach(([label, count, share], index) => {
      expect(items[index]).toHaveTextContent(label);
      expect(items[index]).toHaveTextContent(`${count} · ${share}`);
      expect(shareBarOf(items[index])).toHaveStyle({ width: share });
    });
  });

  test('rounds shares to whole percentages', () => {
    mockQueryHook(useMangaStatuses, {
      isAllowed: true,
      data: [
        { ...mangaStatusesFixture[0], mangaCount: 1 },
        { ...mangaStatusesFixture[1], mangaCount: 2 },
      ],
    });

    render(<MangaStatusBreakdown />);

    const [first, second] = screen.getAllByRole('listitem');
    expect(first).toHaveTextContent('33%');
    expect(second).toHaveTextContent('67%');
  });
});
