import { fireEvent, render, screen } from '@testing-library/react';
import { buildManga } from '@/__test__/utils/fakeDashboard';
import { mockQueryHook } from '@/__test__/utils/mockQueryHook';
import { Manga } from '../types/manga';
import { useHotManga } from '../hooks/useHotManga';
import HotManga from './HotManga';

jest.mock('../hooks/useHotManga', () => ({
  useHotManga: jest.fn(),
}));

jest.mock('./MangaCard', () => ({
  __esModule: true,
  default: ({ manga }: { manga: Manga }) => (
    <article data-testid="manga-card">{manga.name}</article>
  ),
}));

describe('HotManga', () => {
  test('shows a loading status while the hot manga load', () => {
    mockQueryHook(useHotManga, { isLoading: true });

    render(<HotManga />);

    expect(
      screen.getByRole('heading', { name: 'المانجا الساخنة' }),
    ).toBeInTheDocument();
    expect(screen.getByText('العناوين المميزة حالياً')).toBeInTheDocument();
    expect(
      screen.getByRole('status', { name: 'جار التحميل' }),
    ).toBeInTheDocument();
  });

  test('shows a retryable error when the hot manga fail to load', () => {
    const { refetch } = mockQueryHook(useHotManga, { isError: true });

    render(<HotManga />);

    fireEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  test('shows an empty message when no manga is hot', () => {
    mockQueryHook(useHotManga, { data: [] });

    render(<HotManga />);

    expect(screen.getByText('لا توجد بيانات بعد')).toBeInTheDocument();
  });

  test('shows a card for each hot manga in order', () => {
    mockQueryHook(useHotManga, {
      data: [
        buildManga({ id: 'm1', name: 'One Piece' }),
        buildManga({ id: 'm2', name: 'Naruto' }),
      ],
    });

    render(<HotManga />);

    expect(
      screen.getAllByTestId('manga-card').map((card) => card.textContent),
    ).toEqual(['One Piece', 'Naruto']);
  });
});
