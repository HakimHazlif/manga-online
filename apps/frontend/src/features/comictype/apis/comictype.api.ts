import { API_BASE } from '@/config/api';
import { EndpointRequest } from '@/types/endpointRequest';
import { ComictypeBody } from '../types/comictype';

export const COMICTYPE_ROUTE = `${API_BASE}/comictypes`;

export const COMICTYPE_API = {
  // The backend caps `limit` at 100; there are only a few comic types.
  getAll: {
    url: `${COMICTYPE_ROUTE}?limit=100&sortBy=label&sortOrder=ASC`,
    options: { method: 'GET' },
  } satisfies EndpointRequest,

  // Needs the `manage_comictypes` permission.
  getManaged: {
    url: (page: number) =>
      `${COMICTYPE_ROUTE}/manage?page=${page}&sortBy=label&sortOrder=ASC`,
    options: { method: 'GET', credentials: 'include' },
  },

  // Needs the `add_comictype` permission.
  create: {
    url: COMICTYPE_ROUTE,
    options: (body: ComictypeBody): RequestInit => ({
      method: 'POST',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  },

  // Needs the `edit_comictype` permission.
  update: {
    url: (id: string) => `${COMICTYPE_ROUTE}/${id}`,
    options: (body: ComictypeBody): RequestInit => ({
      method: 'PATCH',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  },

  // Needs the `delete_comictype` permission; fails while manga use the type.
  delete: {
    url: (id: string) => `${COMICTYPE_ROUTE}/${id}`,
    options: { method: 'DELETE', credentials: 'include' } satisfies RequestInit,
  },
};
