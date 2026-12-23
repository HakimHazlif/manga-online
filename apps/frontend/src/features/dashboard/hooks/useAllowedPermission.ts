import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { useAppSelector } from '@/hooks/globalState.hook';
import { isLoggedIn } from '@/store/slices/user.slice';

export const useAllowedPermission = (
  permission: string,
): { isLoading: boolean; isAllowed: boolean } => {
  const isLogged = useAppSelector(isLoggedIn);
  const { permissions, isError, isLoading } = usePermissions();

  if (!isLogged || isError) return { isLoading: false, isAllowed: false };

  return { isLoading, isAllowed: permissions.has(permission) };
};
