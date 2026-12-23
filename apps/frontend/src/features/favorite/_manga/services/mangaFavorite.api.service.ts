import { Responser } from '@/lib/api/fetcher';
import { FavoritesCount } from '@/features/favorite/types/favoriteCount';
import { MANGA_FAVORITE_APIS } from '@/features/favorite/_manga/apis/mangaFavorite.api';
import { MangaFavorite } from '../types/mangaFavorite';
import { ClientResponser } from '@/lib/api/clientResponse';

export class MangaFavoriteApiService {
  static async get(mangaId: string) {
    const fetcher = new ClientResponser();
    console.log('MangaFavoriteApiService.get');
    return await fetcher.fetchOne<MangaFavorite>(
      MANGA_FAVORITE_APIS.getOne.url(mangaId),
      {
        options: MANGA_FAVORITE_APIS.getOne.options,
        errorType: 'silent',
      },
    );
  }

  static async getCount(mangaId: string) {
    const fetcher = new ClientResponser();
    console.log('MangaFavoriteApiService.getCount');
    return await fetcher.fetchOne<FavoritesCount>(
      MANGA_FAVORITE_APIS.getCount.url(mangaId),
      {
        options: MANGA_FAVORITE_APIS.getCount.options,
        errorType: 'silent',
      },
    );
  }

  static async addToList({ id }: { id: string }): Promise<MangaFavorite> {
    const fetcher = new ClientResponser();
    console.log('MangaFavoriteApiService.addToList');
    return await fetcher.fetchOne(MANGA_FAVORITE_APIS.addToList.url(id), {
      options: MANGA_FAVORITE_APIS.addToList.options,
      defaultErrorMsg: 'فشل إضافة المانجا لقائمة المفضلات',
    });
  }

  static async removeFromList({ id }: { id: string }): Promise<object> {
    const fetcher = new ClientResponser();
    return await fetcher.fetchOne(MANGA_FAVORITE_APIS.removeFromList.url(id), {
      options: MANGA_FAVORITE_APIS.removeFromList.options,
      defaultErrorMsg: 'فشل إزالة المانجا من قائمة المفضلات',
    });
  }
}
