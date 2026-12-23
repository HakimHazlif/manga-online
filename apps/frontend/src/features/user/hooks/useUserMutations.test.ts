import { act, renderHook, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import { DASHBOARD_QUERY_KEY } from '@/features/dashboard/utils/queryKeys';
import { UserApiService } from '../services/user.api.service';
import { MANAGED_USERS_QUERY_KEY } from './useManagedUsers';
import { useUserMutations } from './useUserMutations';
import { createQueryWrapper } from '@/__test__/utils/chapterDashboard';
import { UserStatus } from '@manga-online/contracts';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

jest.mock('../services/user.api.service', () => ({
  UserApiService: { updateStatus: jest.fn(), deleteCompletely: jest.fn() },
}));

const updateStatus = UserApiService.updateStatus as jest.Mock;
const deleteCompletely = UserApiService.deleteCompletely as jest.Mock;

const deferred = () => {
  let resolve!: (value: unknown) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
};

const setup = () => {
  const { Wrapper, client: queryClient } = createQueryWrapper();
  const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
  const hook = renderHook(() => useUserMutations(), { wrapper: Wrapper });

  return { ...hook, invalidate };
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('useUserMutations.changeStatus', () => {
  test('is idle before it is triggered, and calls nothing', () => {
    const { result } = setup();

    expect(result.current.changeStatus.isIdle).toBe(true);
    expect(updateStatus).not.toHaveBeenCalled();
  });

  test('is pending while the request is in flight, with no side effect yet', async () => {
    const request = deferred();
    updateStatus.mockReturnValue(request.promise);
    const { result, invalidate } = setup();

    act(() => {
      result.current.changeStatus.mutate({
        id: 'user-1',
        status: UserStatus.banned,
      });
    });

    await waitFor(() =>
      expect(result.current.changeStatus.isPending).toBe(true),
    );
    expect(updateStatus).toHaveBeenCalledWith({
      id: 'user-1',
      status: UserStatus.banned,
    });
    expect(invalidate).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();

    await act(async () => request.resolve({}));
  });

  test('on success refreshes the users list and the dashboard figures, and says so', async () => {
    updateStatus.mockResolvedValue({});
    const { result, invalidate } = setup();

    await act(async () => {
      await result.current.changeStatus.mutateAsync({
        id: 'user-1',
        status: UserStatus.inactive,
      });
    });

    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [MANAGED_USERS_QUERY_KEY],
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [DASHBOARD_QUERY_KEY],
    });
    expect(toast.success).toHaveBeenCalledTimes(1);
    expect(toast.error).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(result.current.changeStatus.isSuccess).toBe(true),
    );
  });

  test('on failure shows the server message and refreshes nothing', async () => {
    updateStatus.mockRejectedValue(new Error('حسابات المشرفين محمية'));
    const { result, invalidate } = setup();

    await act(async () => {
      result.current.changeStatus.mutate({
        id: 'admin-1',
        status: UserStatus.banned,
      });
    });

    await waitFor(() => expect(result.current.changeStatus.isError).toBe(true));
    expect(toast.error).toHaveBeenCalledWith('حسابات المشرفين محمية');
    expect(toast.success).not.toHaveBeenCalled();
    expect(invalidate).not.toHaveBeenCalled();
  });

  test('on a failure without a message shows a fallback instead of nothing', async () => {
    updateStatus.mockRejectedValue(new Error(''));
    const { result } = setup();

    await act(async () => {
      result.current.changeStatus.mutate({
        id: 'user-1',
        status: UserStatus.banned,
      });
    });

    await waitFor(() => expect(toast.error).toHaveBeenCalledTimes(1));
    expect((toast.error as jest.Mock).mock.calls[0][0].length).toBeGreaterThan(
      0,
    );
  });

  test('can be tried again after a failure', async () => {
    updateStatus
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce({});
    const { result } = setup();
    const args = { id: 'user-1', status: UserStatus.banned };

    await act(async () => {
      result.current.changeStatus.mutate(args);
    });
    await waitFor(() => expect(result.current.changeStatus.isError).toBe(true));

    await act(async () => {
      await result.current.changeStatus.mutateAsync(args);
    });

    await waitFor(() =>
      expect(result.current.changeStatus.isSuccess).toBe(true),
    );
    expect(toast.success).toHaveBeenCalledTimes(1);
  });
});

describe('useUserMutations.remove', () => {
  test('is idle before it is triggered, and calls nothing', () => {
    const { result } = setup();

    expect(result.current.remove.isIdle).toBe(true);
    expect(deleteCompletely).not.toHaveBeenCalled();
  });

  test('is pending while the request is in flight, with no side effect yet', async () => {
    const request = deferred();
    deleteCompletely.mockReturnValue(request.promise);
    const { result, invalidate } = setup();

    act(() => {
      result.current.remove.mutate('user-1');
    });

    await waitFor(() => expect(result.current.remove.isPending).toBe(true));
    expect(deleteCompletely).toHaveBeenCalledWith('user-1');
    expect(invalidate).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();

    await act(async () => request.resolve({}));
  });

  test('on success refreshes the users list and the dashboard figures, and says so', async () => {
    deleteCompletely.mockResolvedValue({});
    const { result, invalidate } = setup();

    await act(async () => {
      await result.current.remove.mutateAsync('user-1');
    });

    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [MANAGED_USERS_QUERY_KEY],
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [DASHBOARD_QUERY_KEY],
    });
    expect(toast.success).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(result.current.remove.isSuccess).toBe(true));
  });

  test('on failure shows the server message and refreshes nothing', async () => {
    deleteCompletely.mockRejectedValue(new Error('لهذا المستخدم محتوى'));
    const { result, invalidate } = setup();

    await act(async () => {
      result.current.remove.mutate('user-1');
    });

    await waitFor(() => expect(result.current.remove.isError).toBe(true));
    expect(toast.error).toHaveBeenCalledWith('لهذا المستخدم محتوى');
    expect(toast.success).not.toHaveBeenCalled();
    expect(invalidate).not.toHaveBeenCalled();
  });

  test('the two mutations do not share state', async () => {
    const request = deferred();
    deleteCompletely.mockReturnValue(request.promise);
    const { result } = setup();

    act(() => {
      result.current.remove.mutate('user-1');
    });

    await waitFor(() => expect(result.current.remove.isPending).toBe(true));
    expect(result.current.changeStatus.isIdle).toBe(true);

    await act(async () => request.resolve({}));
  });
});
