import { API_BASE } from '@/config/api';
import { MANGA_ROUTE } from '@/features/manga/apis/manga.apis';
import { EndpointRequest } from '@/types/endpointRequest';
import { UpdateChapterBody } from '../types/chapterManagement';

export const CHAPTER_ROUTE = `${API_BASE}/chapters`;

export const CHAPTER_APIS = {
  getFirst: {
    url: (mangaId: string) =>
      `${CHAPTER_ROUTE}?mangaId=${mangaId}&sortBy=number&sortOrder=ASC&limit=1`,
    options: { method: 'GET' },
  } satisfies EndpointRequest<string>,

  getBySlugs: {
    url: ({
      mangaSlug,
      chapterSlug,
    }: {
      mangaSlug: string;
      chapterSlug: string;
    }) => `${MANGA_ROUTE}/slug/${mangaSlug}/chapters/${chapterSlug}`,
    options: {
      method: 'GET',
      next: { revalidate: 60 * 30 },
    },
  } satisfies EndpointRequest<{ mangaSlug: string; chapterSlug: string }>,

  getRecent: {
    url: `${CHAPTER_ROUTE}/recent`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest,

  // Own chapters, or all chapters for users with an `*_any_chapter` permission.
  // `query`: see `toChapterListQuery`.
  getMine: {
    url: (query: string) => `${CHAPTER_ROUTE}/mine?${query}`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest<string>,

  // Pages ordered by slug, without counting a view.
  getPages: {
    url: (id: string) => `${CHAPTER_ROUTE}/${id}/pages`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest<string>,

  // multipart/form-data: chapter fields + `images` files in reading order.
  create: {
    url: CHAPTER_ROUTE,
    options: (body: FormData) => ({
      method: 'POST',
      credentials: 'include',
      body,
    }),
  } satisfies EndpointRequest<never, FormData>,

  update: {
    url: (id: string) => `${CHAPTER_ROUTE}/${id}`,
    options: (body: UpdateChapterBody) => ({
      method: 'PATCH',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  } satisfies EndpointRequest<string, UpdateChapterBody>,

  // multipart/form-data: `order` (JSON PageOrderEntry[]) + new `images` files.
  syncPages: {
    url: (id: string) => `${CHAPTER_ROUTE}/${id}/pages`,
    options: (body: FormData) => ({
      method: 'PUT',
      credentials: 'include',
      body,
    }),
  } satisfies EndpointRequest<string, FormData>,

  delete: {
    url: (id: string) => `${CHAPTER_ROUTE}/${id}`,
    options: { method: 'DELETE', credentials: 'include' },
  } satisfies EndpointRequest<string>,
};
