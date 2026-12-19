import {
  chapterPageOf,
  createHookWrapper,
  loggedInState,
  makeManagedChapter,
} from '@/__test__/utils/dashboardManga';
import { MangaApiService } from '@/features/manga/services/manga.api.service';
import { renderHook, waitFor } from '@testing-library/react';
import { ChapterApiService } from '../services/chapter.api.service';
import { parseChapterListParams } from '../utils/chapterListParams';
import {
  MY_CHAPTERS_QUERY_KEY,
  useManagedMangaChapters,
  useMyChapters,
} from './useMyChapters';

jest.mock('../services/chapter.api.service', () => ({
  ChapterApiService: { getMine: jest.fn(), getPages: jest.fn() },
}));
jest.mock('../../manga/services/manga.api.service', () => ({
  MangaApiService: { getManagedChapters: jest.fn() },
}));

const getMine = ChapterApiService.getMine as jest.Mock;
const getManagedChapters = MangaApiService.getManagedChapters as jest.Mock;

const params = (query = '') =>
  parseChapterListParams(new URLSearchParams(query));

describe('useMyChapters', () => {
  beforeEach(() => getMine.mockReset());

  it('does not request anything for a guest', () => {
    const { wrapper } = createHookWrapper();

    const { result } = renderHook(() => useMyChapters(params()), { wrapper });

    expect(getMine).not.toHaveBeenCalled();
    expect(result.current.fetchStatus).toBe('idle');
  });

  it('requests the list with the filters and returns it', async () => {
    getMine.mockResolvedValue(chapterPageOf([makeManagedChapter()]));
    const { wrapper } = createHookWrapper(loggedInState());

    const { result } = renderHook(
      () => useMyChapters(params('number=5&mangaName=one')),
      { wrapper },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getMine).toHaveBeenCalledWith(params('number=5&mangaName=one'));
    expect(result.current.data?.data).toHaveLength(1);
  });

  it('asks again when a filter changes', async () => {
    getMine.mockResolvedValue(chapterPageOf([]));
    const { wrapper } = createHookWrapper(loggedInState());

    const { result, rerender } = renderHook(
      ({ q }) => useMyChapters(params(q)),
      { wrapper, initialProps: { q: '' } },
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    rerender({ q: 'number=9' });
    await waitFor(() => expect(getMine).toHaveBeenCalledTimes(2));
  });
});

describe('useManagedMangaChapters', () => {
  beforeEach(() => getManagedChapters.mockReset());

  it('waits for a signed-in user and a manga id', () => {
    const guest = createHookWrapper();
    const a = renderHook(() => useManagedMangaChapters('m1', params()), {
      wrapper: guest.wrapper,
    });
    expect(a.result.current.fetchStatus).toBe('idle');

    const noManga = createHookWrapper(loggedInState());
    const b = renderHook(() => useManagedMangaChapters('', params()), {
      wrapper: noManga.wrapper,
    });
    expect(b.result.current.fetchStatus).toBe('idle');
    expect(getManagedChapters).not.toHaveBeenCalled();
  });

  it('requests the chapters of that manga, under the key the mutations refresh', async () => {
    getManagedChapters.mockResolvedValue(chapterPageOf([makeManagedChapter()]));
    const { wrapper, queryClient } = createHookWrapper(loggedInState('user-7'));

    const { result } = renderHook(
      () => useManagedMangaChapters('m1', params('mine=true')),
      { wrapper },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getManagedChapters).toHaveBeenCalledWith('m1', params('mine=true'));
    expect(
      queryClient.getQueryData([
        MY_CHAPTERS_QUERY_KEY,
        'ofManga',
        'user-7',
        'm1',
        params('mine=true'),
      ]),
    ).toBeDefined();
  });
});
