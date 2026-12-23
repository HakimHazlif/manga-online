import {
  createHookWrapper,
  makeCategory,
} from '@/__test__/utils/dashboardManga';
import { renderHook, waitFor } from '@testing-library/react';
import { CategoryApiService } from '../services/category.api.service';
import { CATEGORIES_QUERY_KEY, useCategories } from './useCategories';

jest.mock('../services/category.api.service');

const getAll = CategoryApiService.getAll as jest.Mock;

describe('useCategories', () => {
  beforeEach(() => getAll.mockReset());

  it('loads the categories and caches them under their own key', async () => {
    getAll.mockResolvedValue([makeCategory('c1', 'أكشن')]);
    const { wrapper, queryClient } = createHookWrapper();

    const { result } = renderHook(() => useCategories(), { wrapper });

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
    expect(queryClient.getQueryData([CATEGORIES_QUERY_KEY])).toHaveLength(1);
  });

  it('reports an error when the list cannot be loaded', async () => {
    getAll.mockRejectedValue(new Error('فشل'));
    const { wrapper } = createHookWrapper();

    const { result } = renderHook(() => useCategories(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
