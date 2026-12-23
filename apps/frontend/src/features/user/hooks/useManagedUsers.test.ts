import { renderHook, waitFor } from '@testing-library/react';
import {
  fakeManagedUser,
  fakeUsersPage,
} from '@/__test__/utils/fakeManagedUser';

import { UserApiService } from '../services/user.api.service';
import { MANAGED_USERS_QUERY_KEY, useManagedUsers } from './useManagedUsers';
import { createQueryWrapper } from '@/__test__/utils/chapterDashboard';
import { UserStatus } from '@manga-online/contracts';

jest.mock('../services/user.api.service', () => ({
  UserApiService: { getManaged: jest.fn() },
}));

const getManaged = UserApiService.getManaged as jest.Mock;

const deferred = <T>() => {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
};

beforeEach(() => getManaged.mockReset());

describe('useManagedUsers', () => {
  test('is loading with no data before the first response', async () => {
    const pending = deferred<ReturnType<typeof fakeUsersPage>>();
    getManaged.mockReturnValue(pending.promise);
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useManagedUsers({ page: 1 }), {
      wrapper: Wrapper,
    });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeUndefined();

    pending.resolve(fakeUsersPage([]));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
  });

  test('requests the page it was given and exposes the result', async () => {
    const page = fakeUsersPage([fakeManagedUser()], { pages: 3 });
    getManaged.mockResolvedValue(page);
    const query = { page: 2, q: 'sara', status: UserStatus.banned };
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useManagedUsers(query), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(getManaged).toHaveBeenCalledWith(query);
    expect(result.current.data).toBe(page);
  });

  test('reports an error and no data when the request fails', async () => {
    getManaged.mockRejectedValue(new Error('boom'));
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useManagedUsers({ page: 1 }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error?.message).toBe('boom');
    expect(result.current.data).toBeUndefined();
  });

  test('does not retry by itself once the client says so (one call per failure)', async () => {
    getManaged.mockRejectedValue(new Error('boom'));
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useManagedUsers({ page: 1 }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(getManaged).toHaveBeenCalledTimes(1);
  });

  test('keeps the previous page on screen while the next one loads', async () => {
    const first = fakeUsersPage([fakeManagedUser({ username: 'first' })]);
    const second = deferred<ReturnType<typeof fakeUsersPage>>();
    getManaged.mockResolvedValueOnce(first).mockReturnValueOnce(second.promise);
    const { Wrapper } = createQueryWrapper();

    const { result, rerender } = renderHook(
      ({ page }) => useManagedUsers({ page }),
      { wrapper: Wrapper, initialProps: { page: 1 } },
    );

    await waitFor(() => expect(result.current.data).toBe(first));

    rerender({ page: 2 });

    // while loading page 2: old rows stay, flagged as placeholder, not "loading"
    await waitFor(() => expect(result.current.isFetching).toBe(true));
    expect(result.current.data).toBe(first);
    expect(result.current.isPlaceholderData).toBe(true);
    expect(result.current.isLoading).toBe(false);

    const next = fakeUsersPage([fakeManagedUser({ username: 'second' })]);
    second.resolve(next);

    await waitFor(() => expect(result.current.data).toBe(next));
    expect(result.current.isPlaceholderData).toBe(false);
  });

  test('caches each query under its own key, so filters never share results', async () => {
    getManaged.mockImplementation(async ({ q }: { q?: string }) =>
      fakeUsersPage([fakeManagedUser({ username: q ?? 'all' })]),
    );
    const { Wrapper, client: queryClient } = createQueryWrapper();

    const all = renderHook(() => useManagedUsers({ page: 1 }), {
      wrapper: Wrapper,
    });
    const filtered = renderHook(() => useManagedUsers({ page: 1, q: 'sara' }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(all.result.current.isSuccess).toBe(true));
    await waitFor(() => expect(filtered.result.current.isSuccess).toBe(true));

    expect(all.result.current.data?.data[0].username).toBe('all');
    expect(filtered.result.current.data?.data[0].username).toBe('sara');
    expect(
      queryClient
        .getQueryCache()
        .findAll({ queryKey: [MANAGED_USERS_QUERY_KEY] }),
    ).toHaveLength(2);
  });

  test('refetches on demand', async () => {
    getManaged.mockResolvedValue(fakeUsersPage([]));
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useManagedUsers({ page: 1 }), {
      wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    await result.current.refetch();

    expect(getManaged).toHaveBeenCalledTimes(2);
  });
});
