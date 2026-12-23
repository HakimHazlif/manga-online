import {
  createHookWrapper,
  loggedInState,
} from '@/__test__/utils/dashboardManga';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { renderHook } from '@testing-library/react';
import { useAllowedPermission } from './useAllowedPermission';

jest.mock('../../permission/hooks/usePermissions');

const usePermissionsMock = usePermissions as jest.Mock;

const permissionsState = (
  names: string[],
  { isLoading = false, isError = false } = {},
) =>
  usePermissionsMock.mockReturnValue({
    permissions: new Set(names),
    isLoading,
    isError,
  });

describe('useAllowedPermission', () => {
  it('allows a signed-in user who holds the permission', () => {
    permissionsState(['add_category']);
    const { wrapper } = createHookWrapper(loggedInState());

    const { result } = renderHook(() => useAllowedPermission('add_category'), {
      wrapper,
    });

    expect(result.current).toEqual({ isLoading: false, isAllowed: true });
  });

  it('refuses a signed-in user who lacks the permission', () => {
    permissionsState(['add_manga']);
    const { wrapper } = createHookWrapper(loggedInState());

    const { result } = renderHook(() => useAllowedPermission('add_category'), {
      wrapper,
    });

    expect(result.current.isAllowed).toBe(false);
  });

  it('refuses a guest even if permissions are present in the cache', () => {
    permissionsState(['add_category']);
    const { wrapper } = createHookWrapper();

    const { result } = renderHook(() => useAllowedPermission('add_category'), {
      wrapper,
    });

    expect(result.current).toEqual({ isLoading: false, isAllowed: false });
  });

  it('refuses when the permissions could not be loaded', () => {
    permissionsState(['add_category'], { isError: true });
    const { wrapper } = createHookWrapper(loggedInState());

    const { result } = renderHook(() => useAllowedPermission('add_category'), {
      wrapper,
    });

    expect(result.current).toEqual({ isLoading: false, isAllowed: false });
  });

  it('reports loading and refuses until the permissions arrive', () => {
    permissionsState([], { isLoading: true });
    const { wrapper } = createHookWrapper(loggedInState());

    const { result } = renderHook(() => useAllowedPermission('add_category'), {
      wrapper,
    });

    expect(result.current).toEqual({ isLoading: true, isAllowed: false });
  });
});
