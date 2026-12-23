import { createQueryWrapper } from '@/__test__/utils/chapterDashboard';
import { DASHBOARD_QUERY_KEY } from '@/features/dashboard/utils/queryKeys';
import { act, renderHook, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import { ChapterApiService } from '../services/chapter.api.service';
import { useChapterMutations } from './useChapterMutations';
import { MY_CHAPTERS_QUERY_KEY } from './useMyChapters';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { error: jest.fn(), success: jest.fn() },
}));
jest.mock('../services/chapter.api.service', () => ({
  ChapterApiService: {
    create: jest.fn(),
    update: jest.fn(),
    syncPages: jest.fn(),
    delete: jest.fn(),
  },
}));

const api = ChapterApiService as unknown as Record<
  'create' | 'update' | 'syncPages' | 'delete',
  jest.Mock
>;

const setup = () => {
  const { Wrapper, client } = createQueryWrapper();
  const invalidate = jest.spyOn(client, 'invalidateQueries');
  const hook = renderHook(() => useChapterMutations(), { wrapper: Wrapper });

  return { ...hook, invalidate };
};

const invalidatedKeys = (spy: jest.SpyInstance) =>
  spy.mock.calls.map(([filters]) => filters.queryKey[0]);

const createPayload = {
  mangaId: 'm1',
  slug: 'chapter-1',
  number: 1,
  images: [],
};

describe('useChapterMutations', () => {
  describe('create', () => {
    it('is idle before it is used', () => {
      const { result } = setup();

      expect(result.current.create.isPending).toBe(false);
      expect(api.create).not.toHaveBeenCalled();
    });

    it('is pending while the request runs, then refreshes lists and confirms', async () => {
      let finish: (v: unknown) => void = () => {};
      api.create.mockReturnValue(new Promise((resolve) => (finish = resolve)));
      const { result, invalidate } = setup();

      act(() => result.current.create.mutate(createPayload));
      await waitFor(() => expect(result.current.create.isPending).toBe(true));
      expect(invalidate).not.toHaveBeenCalled();
      expect(toast.success).not.toHaveBeenCalled();

      await act(async () => finish({ id: 'c1' }));

      await waitFor(() => expect(result.current.create.isSuccess).toBe(true));
      expect(invalidatedKeys(invalidate)).toEqual([
        MY_CHAPTERS_QUERY_KEY,
        DASHBOARD_QUERY_KEY,
      ]);
      expect(toast.success).toHaveBeenCalledWith('تمت إضافة الفصل بنجاح');
    });

    it('shows the server error and refreshes nothing when it fails', async () => {
      api.create.mockRejectedValue(new Error('يوجد فصل بهذا المعرّف'));
      const { result, invalidate } = setup();

      act(() => result.current.create.mutate(createPayload));

      await waitFor(() => expect(result.current.create.isError).toBe(true));
      expect(toast.error).toHaveBeenCalledWith('يوجد فصل بهذا المعرّف');
      expect(toast.success).not.toHaveBeenCalled();
      expect(invalidate).not.toHaveBeenCalled();
    });

    it('falls back to a generic message when the error has none', async () => {
      api.create.mockRejectedValue(new Error(''));
      const { result } = setup();

      act(() => result.current.create.mutate(createPayload));

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith('فشل إضافة الفصل'),
      );
    });

    it("runs the caller's onSuccess only after success", async () => {
      api.create.mockResolvedValue({});
      const onSuccess = jest.fn();
      const { result } = setup();

      act(() => result.current.create.mutate(createPayload, { onSuccess }));

      await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    });

    it("does not run the caller's onSuccess on failure", async () => {
      api.create.mockRejectedValue(new Error('x'));
      const onSuccess = jest.fn();
      const { result } = setup();

      act(() => result.current.create.mutate(createPayload, { onSuccess }));

      await waitFor(() => expect(result.current.create.isError).toBe(true));
      expect(onSuccess).not.toHaveBeenCalled();
    });
  });

  describe('save', () => {
    const update = { id: 'c1', body: { name: 'x' } };
    const pages = { chapterId: 'c1', order: [{ id: 'p1' }], images: [] };

    it('updates the details and then the pages, in that order', async () => {
      const calls: string[] = [];
      api.update.mockImplementation(async () => calls.push('update'));
      api.syncPages.mockImplementation(async () => calls.push('syncPages'));
      const { result } = setup();

      act(() => result.current.save.mutate({ update, pages }));

      await waitFor(() => expect(result.current.save.isSuccess).toBe(true));
      expect(calls).toEqual(['update', 'syncPages']);
      expect(api.update).toHaveBeenCalledWith(update);
      expect(api.syncPages).toHaveBeenCalledWith(pages);
    });

    it('skips the part that did not change', async () => {
      api.update.mockResolvedValue({});
      const { result } = setup();

      act(() => result.current.save.mutate({ update }));
      await waitFor(() => expect(result.current.save.isSuccess).toBe(true));

      expect(api.syncPages).not.toHaveBeenCalled();

      api.syncPages.mockResolvedValue([]);
      api.update.mockClear();
      act(() => result.current.save.mutate({ pages }));
      await waitFor(() => expect(api.syncPages).toHaveBeenCalledTimes(1));

      expect(api.update).not.toHaveBeenCalled();
    });

    it('confirms once, after both requests succeed', async () => {
      api.update.mockResolvedValue({});
      api.syncPages.mockResolvedValue([]);
      const { result } = setup();

      act(() => result.current.save.mutate({ update, pages }));

      await waitFor(() => expect(toast.success).toHaveBeenCalledTimes(1));
      expect(toast.success).toHaveBeenCalledWith('تم حفظ الفصل بنجاح');
    });

    // A saved rename must not be hidden behind a failed page upload.
    it('does not touch the pages when the details update fails', async () => {
      api.update.mockRejectedValue(new Error('slug مستخدم'));
      const { result } = setup();

      act(() => result.current.save.mutate({ update, pages }));

      await waitFor(() => expect(result.current.save.isError).toBe(true));
      expect(api.syncPages).not.toHaveBeenCalled();
      expect(toast.error).toHaveBeenCalledWith('slug مستخدم');
    });

    it('still refreshes the lists when the pages fail after the details were saved', async () => {
      api.update.mockResolvedValue({});
      api.syncPages.mockRejectedValue(new Error('فشل رفع الصور'));
      const { result, invalidate } = setup();

      act(() => result.current.save.mutate({ update, pages }));

      await waitFor(() => expect(result.current.save.isError).toBe(true));
      expect(toast.error).toHaveBeenCalledWith('فشل رفع الصور');
      expect(toast.success).not.toHaveBeenCalled();
      expect(invalidatedKeys(invalidate)).toEqual([
        MY_CHAPTERS_QUERY_KEY,
        DASHBOARD_QUERY_KEY,
      ]);
    });
  });

  describe('remove', () => {
    it('deletes by id, then refreshes the lists and confirms', async () => {
      api.delete.mockResolvedValue({});
      const { result, invalidate } = setup();

      act(() => result.current.remove.mutate('c1'));

      await waitFor(() => expect(result.current.remove.isSuccess).toBe(true));
      expect(api.delete).toHaveBeenCalledWith('c1');
      expect(invalidatedKeys(invalidate)).toEqual([
        MY_CHAPTERS_QUERY_KEY,
        DASHBOARD_QUERY_KEY,
      ]);
      expect(toast.success).toHaveBeenCalledWith('تم حذف الفصل بنجاح');
    });

    it('is pending during the request', async () => {
      api.delete.mockReturnValue(new Promise(() => {}));
      const { result } = setup();

      act(() => result.current.remove.mutate('c1'));

      await waitFor(() => expect(result.current.remove.isPending).toBe(true));
    });

    it('shows the server message and keeps the lists when it is refused', async () => {
      api.delete.mockRejectedValue(new Error('غير مسموح لك'));
      const { result, invalidate } = setup();

      act(() => result.current.remove.mutate('c1'));

      await waitFor(() => expect(result.current.remove.isError).toBe(true));
      expect(toast.error).toHaveBeenCalledWith('غير مسموح لك');
      expect(invalidate).not.toHaveBeenCalled();
    });
  });
});
