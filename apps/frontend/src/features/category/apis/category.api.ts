import { API_BASE } from '@/config/api';
import { EndpointRequest } from '@/types/endpointRequest';
import {
  CreateCategoryBody,
  UpdateCategoryBody,
} from '@manga-online/contracts';

export const CATEGORY_ROUTE = `${API_BASE}/categories`;

export const CATEGORY_API = {
  // The backend caps `limit` at 100.
  getAll: {
    url: `${CATEGORY_ROUTE}?limit=100&sortBy=name&sortOrder=ASC`,
    options: { method: 'GET' },
  } satisfies EndpointRequest,

  // Needs the `manage_categories` permission.
  getManaged: {
    url: (page: number) =>
      `${CATEGORY_ROUTE}/manage?page=${page}&sortBy=name&sortOrder=ASC`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest<number>,

  // The category with its manga count. Needs `manage_category_list`.
  getManagedOne: {
    url: (id: string) => `${CATEGORY_ROUTE}/${id}/manage`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest<string>,

  // The manga bound to the category (`bound=false`: the ones that are not).
  // Needs `manage_category_list`. `query`: see `toMangaListQuery`.
  getManagedManga: {
    url: ({ id, query }: { id: string; query: string }) =>
      `${CATEGORY_ROUTE}/${id}/manage/manga?${query}`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest<{ id: string; query: string }>,

  // Needs `manage_category_list`. 409 when the manga is already bound.
  bindManga: {
    url: ({ id, mangaId }: { id: string; mangaId: string }) =>
      `${CATEGORY_ROUTE}/${id}/manga/${mangaId}`,
    options: { method: 'POST', credentials: 'include' },
  } satisfies EndpointRequest<{ id: string; mangaId: string }>,

  // Needs `manage_category_list`. The manga itself is kept.
  unbindManga: {
    url: ({ id, mangaId }: { id: string; mangaId: string }) =>
      `${CATEGORY_ROUTE}/${id}/manga/${mangaId}`,
    options: { method: 'DELETE', credentials: 'include' },
  } satisfies EndpointRequest<{ id: string; mangaId: string }>,

  // Needs `manage_category_list`.
  unbindAllManga: {
    url: (id: string) => `${CATEGORY_ROUTE}/${id}/manga`,
    options: { method: 'DELETE', credentials: 'include' },
  } satisfies EndpointRequest<string>,

  // Needs the `add_category` permission.
  create: {
    url: CATEGORY_ROUTE,
    options: (body: CreateCategoryBody) => ({
      method: 'POST',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  } satisfies EndpointRequest<never, CreateCategoryBody>,

  // Needs the `edit_category` permission.
  update: {
    url: (id: string) => `${CATEGORY_ROUTE}/${id}`,
    options: (body: UpdateCategoryBody) => ({
      method: 'PATCH',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  } satisfies EndpointRequest<string, UpdateCategoryBody>,

  // Needs the `delete_category` permission. Refused (409) while manga use it.
  delete: {
    url: (id: string) => `${CATEGORY_ROUTE}/${id}`,
    options: { method: 'DELETE', credentials: 'include' },
  } satisfies EndpointRequest<string>,
};
