import { API_BASE } from '@/config/api';
import { EndpointRequest } from '@/types/endpointRequest';
import { ManagedUsersQuery } from '../types/userManagement';
import { UserStatus } from '@manga-online/contracts';

export const USER_ROUTE = `${API_BASE}/users`;

export const USER_APIS = {
  // Dashboard list (`view_users`).
  getManaged: {
    url: ({ page, q, status }: ManagedUsersQuery) => {
      const params = new URLSearchParams({
        page: String(page),
        sortBy: 'createdAt',
        sortOrder: 'DESC',
      });

      if (q) params.set('q', q);
      if (status) params.set('status', status);

      return `${USER_ROUTE}?${params.toString()}`;
    },
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest<ManagedUsersQuery>,

  // `edit_users`. The ADMIN role is refused by the server.
  updateStatus: {
    url: (id: string) => `${USER_ROUTE}/${encodeURIComponent(id)}/status`,
    options: (status: UserStatus) => ({
      method: 'PATCH',
      credentials: 'include',
      body: JSON.stringify({ status }),
    }),
  } satisfies EndpointRequest<string, UserStatus>,

  // `delete_users`: removes the row for good.
  deleteCompletely: {
    url: (id: string) => `${USER_ROUTE}/${encodeURIComponent(id)}`,
    options: { method: 'DELETE', credentials: 'include' },
  } satisfies EndpointRequest<string>,
};
