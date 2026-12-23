import { createHookWrapper } from '@/__test__/utils/dashboardManga';
import { MangaApiService } from '@/features/manga/services/manga.api.service';
import { renderHook, waitFor } from '@testing-library/react';
import { useAllowedPermission } from './useAllowedPermission';
import { useMangaStatuses } from './useMangaStatuses';

jest.mock('../../manga/services/manga.api.service');
jest.mock('./useAllowedPermission');

const getStatuses = MangaApiService.getStatuses as jest.Mock;
const allowed = useAllowedPermission as jest.Mock;

describe('useMangaStatuses', () => {
  beforeEach(() => {
    getStatuses.mockReset();
    allowed.mockReset();
  });

  it('asks for the read_manga_statuses permission', () => {
    allowed.mockReturnValue({ isLoading: false, isAllowed: false });
    const { wrapper } = createHookWrapper();

    renderHook(() => useMangaStatuses(), { wrapper });

    expect(allowed).toHaveBeenCalledWith('read_manga_statuses');
  });

  it('does not request the statuses without the permission', () => {
    allowed.mockReturnValue({ isLoading: false, isAllowed: false });
    const { wrapper } = createHookWrapper();

    const { result } = renderHook(() => useMangaStatuses(), { wrapper });

    expect(getStatuses).not.toHaveBeenCalled();
    expect(result.current.isAllowed).toBe(false);
    expect(result.current.data).toBeUndefined();
  });

  it('is loading while the permission is being resolved', () => {
    allowed.mockReturnValue({ isLoading: true, isAllowed: false });
    const { wrapper } = createHookWrapper();

    const { result } = renderHook(() => useMangaStatuses(), { wrapper });

    expect(result.current.isLoading).toBe(true);
  });

  it('loads the statuses when the permission is held', async () => {
    allowed.mockReturnValue({ isLoading: false, isAllowed: true });
    getStatuses.mockResolvedValue([
      { id: 's1', label: 'مستمر', mangaCount: 3 },
    ]);
    const { wrapper } = createHookWrapper();

    const { result } = renderHook(() => useMangaStatuses(), { wrapper });

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data).toEqual([
      { id: 's1', label: 'مستمر', mangaCount: 3 },
    ]);
  });
});
