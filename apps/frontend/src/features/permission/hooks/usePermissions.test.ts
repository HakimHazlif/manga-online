import {
  createHookWrapper,
  loggedInState,
} from '@/__test__/utils/dashboardManga';
import { renderHook, waitFor } from '@testing-library/react';
import { PermissionApiService } from '../service/permission.api.service';
import { usePermissions } from './usePermissions';

jest.mock('../service/permission.api.service');

const getPermissions = PermissionApiService.getPermissions as jest.Mock;

describe('usePermissions', () => {
  beforeEach(() => getPermissions.mockReset());

  it('does not ask for permissions when nobody is signed in', () => {
    const { wrapper } = createHookWrapper();

    const { result } = renderHook(() => usePermissions(), { wrapper });

    expect(getPermissions).not.toHaveBeenCalled();
    expect(result.current.permissions.size).toBe(0);
  });

  it('exposes the permission names as a set once loaded', async () => {
    getPermissions.mockResolvedValue([
      { name: 'manage_manga' },
      { name: 'add_manga' },
    ]);
    const { wrapper } = createHookWrapper(loggedInState());

    const { result } = renderHook(() => usePermissions(), { wrapper });

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.permissions.has('manage_manga')).toBe(true);
    expect(result.current.permissions.has('add_manga')).toBe(true);
    expect(result.current.permissions.has('delete_any_manga')).toBe(false);
  });

  it('grants nothing while loading and when the request fails', async () => {
    getPermissions.mockRejectedValue(new Error('فشل'));
    const { wrapper } = createHookWrapper(loggedInState());

    const { result } = renderHook(() => usePermissions(), { wrapper });

    expect(result.current.permissions.size).toBe(0);
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.permissions.size).toBe(0);
  });

  it('keeps the permissions of each user apart (the cache key holds the user id)', async () => {
    getPermissions.mockResolvedValueOnce([{ name: 'manage_manga' }]);
    const first = createHookWrapper(loggedInState('user-1'));
    const { result } = renderHook(() => usePermissions(), {
      wrapper: first.wrapper,
    });
    await waitFor(() => expect(result.current.permissions.size).toBe(1));

    expect(
      first.queryClient.getQueryData(['permissions', 'user-1']),
    ).toBeDefined();
    expect(
      first.queryClient.getQueryData(['permissions', 'user-2']),
    ).toBeUndefined();
  });
});
