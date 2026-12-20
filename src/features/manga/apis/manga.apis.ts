import { API_BASE } from '@/config/api';
import { EndpointRequest } from '@/types/endpointRequest';
import { UpdateMangaBody } from '../types/manga';

export const MANGA_ROUTE = `${API_BASE}/manga`;

export const MANGA_API = {
  getAll: {
    url: MANGA_ROUTE,
    options: { method: 'GET' },
  } satisfies EndpointRequest,

  getPopular: {
    url: `${MANGA_ROUTE}?sortBy=views&limit=10`,
    options: {
      method: 'GET',
      cache: 'force-cache',
      next: {
        revalidate: 60 * 60 * 24,
      },
    },
  } satisfies EndpointRequest,

  /**
   * The same list, never cached. The public pages may show a list that is a day
   * old, but an admin acts on these rows: a cached manga may be deleted already.
   */
  getPopularLive: {
    url: `${MANGA_ROUTE}?sortBy=views&limit=10`,
    options: { method: 'GET', cache: 'no-store' },
  } satisfies EndpointRequest,

  getHot: {
    url: `${MANGA_ROUTE}?hot=true`,
    options: { method: 'GET' },
  } satisfies EndpointRequest,

  // `query`: see `toMangaListQuery`.
  getByUser: {
    url: (query: string) => `${MANGA_ROUTE}/mine?${query}`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest<string>,

  // One manga for its management page; 403 unless the user may manage it.
  getManaged: {
    url: (id: string) => `${MANGA_ROUTE}/mine/${id}`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest<string>,

  // Every chapter of the manga, whoever created it. `query`: see `toChapterListQuery`.
  getManagedChapters: {
    url: ({ id, query }: { id: string; query: string }) =>
      `${MANGA_ROUTE}/mine/${id}/chapters?${query}`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest<{ id: string; query: string }>,

  // multipart/form-data: manga fields, `categoryIds` (JSON array) and `cover`.
  create: {
    url: MANGA_ROUTE,
    options: (body: FormData) => ({
      method: 'POST',
      credentials: 'include',
      body,
    }),
  } satisfies EndpointRequest<never, FormData>,

  // TODO: move this to MANGA_RATING_APIS
  //   getRatings: {
  //     url: `${MANGA_ROUTE}/ratings`,
  //     options: { method: 'GET', credentials: 'include' },
  //   } satisfies EndpointRequest,

  search: {
    url: (query: string) =>
      `${MANGA_ROUTE}/search?q=${encodeURIComponent(query)}`,
    options: { method: 'GET' },
  } satisfies EndpointRequest<string>,

  getStatuses: {
    url: `${MANGA_ROUTE}/statuses`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest,

  getStats: {
    url: (id: string) => `${MANGA_ROUTE}/id/${id}/stats`,
    options: { method: 'GET' },
  } satisfies EndpointRequest<string>,
  getById: {
    url: (id: string) => `${MANGA_ROUTE}/id/${id}`,
    options: { method: 'GET' },
  } satisfies EndpointRequest<string>,

  getBySlug: {
    url: (slug: string) => `${MANGA_ROUTE}/slug/${slug}`,
    options: { method: 'GET' },
  } satisfies EndpointRequest<string>,

  getChapters: {
    url: ({
      mangaSlug,
      sortOrder,
      currentPage,
    }: {
      mangaSlug: string;
      sortOrder: 'ASC' | 'DESC';
      currentPage: number;
    }) =>
      `${MANGA_ROUTE}/slug/${mangaSlug}/chapters?sortBy=number&sortOrder=${sortOrder}&page=${currentPage}`,
    options: { method: 'GET' },
  } satisfies EndpointRequest<{
    mangaSlug: string;
    sortOrder: 'ASC' | 'DESC';
    currentPage: number;
  }>,

  getChapterBySlug: {
    url: ({
      mangaSlug,
      chapterSlug,
    }: {
      mangaSlug: string;
      chapterSlug: string;
    }) => `${MANGA_ROUTE}/slug/${mangaSlug}/chapters/${chapterSlug}`,
    options: { method: 'GET' },
  } satisfies EndpointRequest<{
    mangaSlug: string;
    chapterSlug: string;
  }>,

  getAllChapters: {
    url: (mangaSlug: string) => `${MANGA_ROUTE}/slug/${mangaSlug}/all-chapters`,
    options: { method: 'GET' },
  } satisfies EndpointRequest<string>,

  update: {
    url: (id: string) => `${MANGA_ROUTE}/${id}`,
    options: (body: UpdateMangaBody) => ({
      method: 'PATCH',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  } satisfies EndpointRequest<string, UpdateMangaBody>,

  // multipart/form-data: the changed manga fields, `categoryIds` and `cover`.
  updateForm: {
    url: (id: string) => `${MANGA_ROUTE}/${id}`,
    options: (body: FormData) => ({
      method: 'PATCH',
      credentials: 'include',
      body,
    }),
  } satisfies EndpointRequest<string, FormData>,

  delete: {
    url: (id: string) => `${MANGA_ROUTE}/${id}`,
    options: {
      method: 'DELETE',
      credentials: 'include',
    },
  } satisfies EndpointRequest<string>,

  getSimilar: {
    url: (slug: string) => `${MANGA_ROUTE}/slug/${slug}/similar`,
    options: { method: 'GET' },
  } satisfies EndpointRequest<string>,
};
