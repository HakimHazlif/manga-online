import {
  createHookWrapper,
  loggedInState,
  makeManga,
  pageOf,
} from '@/__test__/utils/dashboardManga';
import { renderHook, waitFor } from '@testing-library/react';
import { MangaApiService } from '../services/manga.api.service';
import { parseMangaListParams } from '../utils/mangaListParams';
import { MY_MANGA_QUERY_KEY, useManagedManga, useMyManga } from './useMyManga';

jest.mock('../services/manga.api.service');

const getByUser = MangaApiService.getByUser as jest.Mock;
const getManaged = MangaApiService.getManaged as jest.Mock;

const params = (page = 1) => ({
  ...parseMangaListParams(new URLSearchParams()),
  page,
});

describe('useMyManga', () => {
  beforeEach(() => getByUser.mockReset());

  it('does not request anything for a guest', () => {
    const { wrapper } = createHookWrapper();

    const { result } = renderHook(() => useMyManga(params(1)), { wrapper });

    expect(getByUser).not.toHaveBeenCalled();
    expect(result.current.fetchStatus).toBe('idle');
  });

  it('requests the page of the signed-in user and returns it', async () => {
    getByUser.mockResolvedValue(pageOf([makeManga({ name: 'Naruto' })], 3));
    const { wrapper } = createHookWrapper(loggedInState());

    const { result } = renderHook(() => useMyManga(params(2)), { wrapper });

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getByUser).toHaveBeenCalledWith(params(2));
    expect(result.current.data?.data[0].name).toBe('Naruto');
    expect(result.current.data?.pagination.pages).toBe(3);
  });

  it('caches each page and user separately, under the key the mutations invalidate', async () => {
    getByUser.mockResolvedValue(pageOf([]));
    const { wrapper, queryClient } = createHookWrapper(loggedInState('user-7'));

    const { result } = renderHook(() => useMyManga(params(4)), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(
      queryClient.getQueryData([MY_MANGA_QUERY_KEY, 'user-7', params(4)]),
    ).toBeDefined();
    expect(
      queryClient.getQueryData([MY_MANGA_QUERY_KEY, 'user-7', params(1)]),
    ).toBeUndefined();
  });

  it('keeps the previous page on screen while the next one loads', async () => {
    let release: (value: unknown) => void = () => {};
    getByUser
      .mockResolvedValueOnce(pageOf([makeManga({ name: 'Page one' })], 2))
      .mockReturnValueOnce(new Promise((resolve) => (release = resolve)));
    const { wrapper } = createHookWrapper(loggedInState());

    const { result, rerender } = renderHook(
      ({ page }) => useMyManga(params(page)),
      {
        wrapper,
        initialProps: { page: 1 },
      },
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    rerender({ page: 2 });

    expect(result.current.isPlaceholderData).toBe(true);
    expect(result.current.data?.data[0].name).toBe('Page one');

    release(pageOf([makeManga({ name: 'Page two' })], 2));
    await waitFor(() => expect(result.current.isPlaceholderData).toBe(false));
    expect(result.current.data?.data[0].name).toBe('Page two');
  });

  it('requests again when a filter changes, and keeps the filters in the key', async () => {
    getByUser.mockResolvedValue(pageOf([]));
    const { wrapper } = createHookWrapper(loggedInState());

    const { result, rerender } = renderHook(
      ({ search }) => useMyManga({ ...params(1), search }),
      { wrapper, initialProps: { search: '' } },
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    rerender({ search: 'one' });

    await waitFor(() => expect(getByUser).toHaveBeenCalledTimes(2));
    expect(getByUser).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'one', page: 1 }),
    );
  });

  it('reports an error when the request fails', async () => {
    getByUser.mockRejectedValue(new Error('فشل'));
    const { wrapper } = createHookWrapper(loggedInState());

    const { result } = renderHook(() => useMyManga(params(1)), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

describe('useManagedManga', () => {
  beforeEach(() => getManaged.mockReset());

  it('does not request anything for a guest', () => {
    const { wrapper } = createHookWrapper();

    const { result } = renderHook(() => useManagedManga('m1'), { wrapper });

    expect(getManaged).not.toHaveBeenCalled();
    expect(result.current.fetchStatus).toBe('idle');
  });

  it('requests the manga by id and returns it', async () => {
    getManaged.mockResolvedValue(makeManga({ id: 'm1', name: 'Bleach' }));
    const { wrapper } = createHookWrapper(loggedInState());

    const { result } = renderHook(() => useManagedManga('m1'), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getManaged).toHaveBeenCalledWith('m1');
    expect(result.current.data?.name).toBe('Bleach');
  });

  it('is cached under the key the manga mutations invalidate', async () => {
    getManaged.mockResolvedValue(makeManga());
    const { wrapper, queryClient } = createHookWrapper(loggedInState('u9'));

    const { result } = renderHook(() => useManagedManga('m1'), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(
      queryClient.getQueryData([MY_MANGA_QUERY_KEY, 'detail', 'u9', 'm1']),
    ).toBeDefined();
  });

  it('does not retry a refusal: a 403 will not change', async () => {
    getManaged.mockRejectedValue(new Error('غير مسموح'));
    const { wrapper } = createHookWrapper(loggedInState());

    const { result } = renderHook(() => useManagedManga('m1'), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(getManaged).toHaveBeenCalledTimes(1);
  });
});
