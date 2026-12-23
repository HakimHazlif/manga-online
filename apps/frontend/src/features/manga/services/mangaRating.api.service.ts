import { Rating } from '@/features/rating/types/rating';
import { MANGA_RATING_API } from '../apis/mangaRating.apis';
import { ClientResponser } from '@/lib/api/clientResponse';

export class MangaRatingApiService {
  static async add({
    mangaId,
    score,
    byGuest = false,
  }: {
    mangaId: string;
    score: number;
    byGuest?: boolean;
  }): Promise<Rating> {
    const { url, options } = MANGA_RATING_API[byGuest ? 'guestAdd' : 'userAdd'];

    const fetcher = new ClientResponser();
    return await fetcher.fetchOne(url(mangaId), {
      options: options(score),
      defaultErrorMsg: 'فشل إضافة تقييم للمانجا',
    });
  }

  static async update({
    mangaId,
    score,
    byGuest = false,
  }: {
    mangaId: string;
    score: number;
    byGuest?: boolean;
  }) {
    const { url, options } =
      MANGA_RATING_API[byGuest ? 'guestUpdate' : 'userUpdate'];

    const fetcher = new ClientResponser();
    return await fetcher.fetchOne(url(mangaId), {
      options: options(score),
      defaultErrorMsg: 'فشل تحديث تقييم المانجا',
    });
  }

  static async remove({ mangaId }: { mangaId: string }) {
    const fetcher = new ClientResponser();
    return await fetcher.fetchOne(MANGA_RATING_API.delete.url(mangaId), {
      options: MANGA_RATING_API.delete.options,
      defaultErrorMsg: 'فشل تحديث تقييم المانجا',
    });
  }
}
