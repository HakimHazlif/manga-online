import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PermissionApiService } from '../service/permission.api.service';

export const usePermissions = () => {
  const userData = useAppSelector(user);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['permissions', userData.id],
    queryFn: () => PermissionApiService.getPermissions(),
    enabled: !!userData?.id,
  });

  const permissions = useMemo(
    () => new Set(data?.map((permission) => permission.name) ?? []),
    [data],
  );

  return {
    permissions,
    isLoading,
    isError,
  };
};
