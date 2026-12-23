import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { UserApiService } from '../services/user.api.service';
import { ManagedUsersQuery } from '../types/userManagement';

export const MANAGED_USERS_QUERY_KEY = 'managedUsers';

export const useManagedUsers = (query: ManagedUsersQuery) =>
  useQuery({
    queryKey: [MANAGED_USERS_QUERY_KEY, query],
    queryFn: () => UserApiService.getManaged(query),
    placeholderData: keepPreviousData,
  });
