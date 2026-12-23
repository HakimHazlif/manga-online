import { MANGA_ROUTE } from './manga.apis';

const mangaRatingUrl = (mangaId: string) => `${MANGA_ROUTE}/${mangaId}/ratings`;
const guestMangaRatingUrl = (mangaId: string) =>
  `${MANGA_ROUTE}/${mangaId}/ratings/guest`;

const scoreOptions =
  (method: 'POST' | 'PATCH', byGuest: boolean = false) =>
  (score: number): RequestInit => ({
    method,
    body: JSON.stringify({ score }),
    credentials: byGuest ? 'omit' : 'include',
  });

export const MANGA_RATING_API = {
  userAdd: {
    url: mangaRatingUrl,
    options: scoreOptions('POST'),
  },
  guestAdd: {
    url: guestMangaRatingUrl,
    options: scoreOptions('POST', true),
  },
  userUpdate: {
    url: mangaRatingUrl,
    options: scoreOptions('PATCH'),
  },
  guestUpdate: {
    url: guestMangaRatingUrl,
    options: scoreOptions('PATCH', true),
  },
  delete: {
    url: mangaRatingUrl,
    options: {
      method: 'DELETE',
    },
  },
};
