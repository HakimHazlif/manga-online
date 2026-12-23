import { createHookWrapper, makeManga } from '@/__test__/utils/dashboardManga';
import { DASHBOARD_QUERY_KEY } from '@/features/dashboard/utils/queryKeys';
import { act, renderHook, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import { MangaApiService } from '../services/manga.api.service';
import { useMangaMutations } from './useMangaMutations';
import { MY_MANGA_QUERY_KEY } from './useMyManga';

jest.mock('../services/manga.api.service');
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

const api = MangaApiService as jest.Mocked<typeof MangaApiService>;
const payload = { name: 'Naruto', slug: 'naruto', statusId: 's1' };

const setup = () => {
  const { wrapper, queryClient } = createHookWrapper();
  const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
  const hook = renderHook(() => useMangaMutations(), { wrapper });
  return { ...hook, invalidate };
};

/** A promise a test settles by hand, to observe the "while" state. */
const deferred = <T>() => {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe('useMangaMutations', () => {
  beforeEach(() => jest.clearAllMocks());

  describe.each([
    {
      name: 'create',
      method: 'create' as const,
      run: (result: ReturnType<typeof setup>['result']) =>
        result.current.create.mutate(payload),
      state: (result: ReturnType<typeof setup>['result']) =>
        result.current.create,
      success: 'تمت إضافة المانجا بنجاح',
      failure: 'فشل إضافة المانجا',
    },
    {
      name: 'update',
      method: 'updateForm' as const,
      run: (result: ReturnType<typeof setup>['result']) =>
        result.current.update.mutate({ id: 'm1', payload: { name: 'x' } }),
      state: (result: ReturnType<typeof setup>['result']) =>
        result.current.update,
      success: 'تم تعديل المانجا بنجاح',
      failure: 'فشل تعديل المانجا',
    },
    {
      name: 'remove',
      method: 'delete' as const,
      run: (result: ReturnType<typeof setup>['result']) =>
        result.current.remove.mutate('m1'),
      state: (result: ReturnType<typeof setup>['result']) =>
        result.current.remove,
      success: 'تم حذف المانجا بنجاح',
      failure: 'فشل حذف المانجا',
    },
  ])('$name', ({ method, run, state, success, failure }) => {
    const call = () => api[method] as unknown as jest.Mock;

    it('is idle before it runs and makes no noise', () => {
      const { result, invalidate } = setup();

      expect(state(result).isIdle).toBe(true);
      expect(call()).not.toHaveBeenCalled();
      expect(toast.success).not.toHaveBeenCalled();
      expect(invalidate).not.toHaveBeenCalled();
    });

    it('is pending while the request runs, and shows nothing yet', async () => {
      const request = deferred<unknown>();
      call().mockReturnValue(request.promise);
      const { result, invalidate } = setup();

      act(() => run(result));

      await waitFor(() => expect(state(result).isPending).toBe(true));
      expect(toast.success).not.toHaveBeenCalled();
      expect(invalidate).not.toHaveBeenCalled();

      request.resolve(makeManga());
      await waitFor(() => expect(state(result).isSuccess).toBe(true));
    });

    it('after success: reports it and refreshes the manga list and the dashboard figures', async () => {
      call().mockResolvedValue(makeManga());
      const { result, invalidate } = setup();

      act(() => run(result));

      await waitFor(() => expect(state(result).isSuccess).toBe(true));
      expect(toast.success).toHaveBeenCalledWith(success);
      expect(toast.error).not.toHaveBeenCalled();
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: [MY_MANGA_QUERY_KEY],
      });
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: [DASHBOARD_QUERY_KEY],
      });
    });

    it('after failure: shows the server message and keeps the cached data', async () => {
      call().mockRejectedValue(new Error('غير مسموح لك بالقيام بهذا الإجراء'));
      const { result, invalidate } = setup();

      act(() => run(result));

      await waitFor(() => expect(state(result).isError).toBe(true));
      expect(toast.error).toHaveBeenCalledWith(
        'غير مسموح لك بالقيام بهذا الإجراء',
      );
      expect(toast.success).not.toHaveBeenCalled();
      expect(invalidate).not.toHaveBeenCalled();
    });

    it('after failure without a message: shows a default one', async () => {
      call().mockRejectedValue(new Error(''));
      const { result } = setup();

      act(() => run(result));

      await waitFor(() => expect(state(result).isError).toBe(true));
      expect(toast.error).toHaveBeenCalledWith(failure);
    });
  });

  it('sends the form values to the right service call', async () => {
    api.create.mockResolvedValue(makeManga());
    api.updateForm.mockResolvedValue(makeManga());
    api.delete.mockResolvedValue({});
    const { result } = setup();

    act(() => {
      result.current.create.mutate(payload);
      result.current.update.mutate({ id: 'm9', payload: { slug: 'new' } });
      result.current.remove.mutate('m3');
    });

    await waitFor(() => expect(api.delete).toHaveBeenCalled());
    expect(api.create).toHaveBeenCalledWith(payload, expect.anything());
    expect(api.updateForm).toHaveBeenCalledWith(
      { id: 'm9', payload: { slug: 'new' } },
      expect.anything(),
    );
    expect(api.delete.mock.calls[0][0]).toBe('m3');
  });
});
