import { createHookWrapper } from '@/__test__/utils/dashboardManga';
import { renderHook, waitFor } from '@testing-library/react';
import { ComictypeApiService } from '../services/comictype.api.service';
import { COMICTYPES_QUERY_KEY, useComictypes } from './useComictypes';

jest.mock('../services/comictype.api.service');

const getAll = ComictypeApiService.getAll as jest.Mock;

describe('useComictypes', () => {
  beforeEach(() => getAll.mockReset());

  it('loads the comic types and caches them under their own key', async () => {
    getAll.mockResolvedValue([{ id: 't1', label: 'مانجا' }]);
    const { wrapper, queryClient } = createHookWrapper();

    const { result } = renderHook(() => useComictypes(), { wrapper });

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([{ id: 't1', label: 'مانجا' }]);
    expect(queryClient.getQueryData([COMICTYPES_QUERY_KEY])).toBeDefined();
  });

  it('reports an error when the list cannot be loaded', async () => {
    getAll.mockRejectedValue(new Error('فشل'));
    const { wrapper } = createHookWrapper();

    const { result } = renderHook(() => useComictypes(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
