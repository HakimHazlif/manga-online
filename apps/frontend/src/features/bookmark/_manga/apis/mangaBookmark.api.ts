import { MANGA_ROUTE } from '@/features/manga/apis/manga.apis';
import { EndpointRequest } from '@/types/endpointRequest';
import { BookmarkStatus } from '../../enums/bookmarkStatus';
import { AddBookmarkArgs } from '../../types/addBookmarkArgs';
import { UpdateBookmarkStatusArgs } from '../../types/updateBookmarkStatus';

export const MANGA_BOOKMARK_ROUTE = `${MANGA_ROUTE}/bookmarks`;
const formatApi = (mangaId: string) => `${MANGA_ROUTE}/${mangaId}/bookmarks`;

export const MANGA_BOOKMARK_APIS = {
  getAll: {
    url: MANGA_BOOKMARK_ROUTE,
    options: {
      method: 'GET',
      credentials: 'include',
    },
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
    options: ({ status = BookmarkStatus.OnHold }: AddBookmarkArgs) => ({
      method: 'POST',
      credentials: 'include',
      body: JSON.stringify({ status }),
    }),
  } satisfies EndpointRequest<string, AddBookmarkArgs>,

  removeFromList: {
    url: (id: string) => formatApi(id),
    options: {
      method: 'DELETE',
      credentials: 'include',
    },
  } satisfies EndpointRequest<string>,

  updateStatus: {
    url: (id: string) => formatApi(id),
    options: ({ status }: UpdateBookmarkStatusArgs) => ({
      method: 'PATCH',
      credentials: 'include',
      body: JSON.stringify({ status }),
    }),
  } satisfies EndpointRequest<string, UpdateBookmarkStatusArgs>,
};
