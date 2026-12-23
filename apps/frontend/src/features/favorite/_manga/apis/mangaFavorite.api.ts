import { MANGA_ROUTE } from '@/features/manga/apis/manga.apis';
import { EndpointRequest } from '@/types/endpointRequest';

export const MANGA_FAVORITE_ROUTE = `${MANGA_ROUTE}/favorites`;
const formatApi = (mangaId: string) => `${MANGA_ROUTE}/${mangaId}/favorites`;

export const MANGA_FAVORITE_APIS = {
  getAll: {
    url: MANGA_FAVORITE_ROUTE,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest,

  getOne: {
    url: (mangaId: string) => formatApi(mangaId),
    options: {
      method: 'GET',
      credentials: 'include',
    },
  } satisfies EndpointRequest<string>,

  getCount: {
    url: (mangaId: string) => `${formatApi(mangaId)}/count`,
    options: {
      method: 'GET',
    },
  } satisfies EndpointRequest<string>,

  addToList: {
    url: (id: string) => formatApi(id),
    options: {
      method: 'POST',
      credentials: 'include',
    },
  } satisfies EndpointRequest<string>,

  removeFromList: {
    url: (id: string) => formatApi(id),
    options: {
      method: 'DELETE',
      credentials: 'include',
    },
  } satisfies EndpointRequest<string>,
};
