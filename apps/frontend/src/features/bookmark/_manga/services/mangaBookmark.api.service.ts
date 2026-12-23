import { Responser } from '@/lib/api/fetcher';
import { BookmarksCount } from '@/features/bookmark/types/BookmarksCount';
import { MangaBookmark } from '@/features/bookmark/_manga/types/mangaBookmark';
import { BookmarkStatus } from '@/features/bookmark/enums/bookmarkStatus';
import { AddBookmarkArgs } from '@/features/bookmark/types/addBookmarkArgs';
import { MANGA_BOOKMARK_APIS } from '@/features/bookmark/_manga/apis/mangaBookmark.api';

export class MangaBookmarkApiService {
  static async get(mangaId: string) {
    const fetcher = new Responser();
    return await fetcher.fetchOne<MangaBookmark>(
      MANGA_BOOKMARK_APIS.getOne.url(mangaId),
      {
        options: MANGA_BOOKMARK_APIS.getOne.options,
        errorType: 'silent',
      },
    );
  }

  static async getCount(mangaId: string) {
    const fetcher = new Responser();
    return await fetcher.fetchOne<BookmarksCount>(
      MANGA_BOOKMARK_APIS.getCount.url(mangaId),
      {
        options: MANGA_BOOKMARK_APIS.getCount.options,
        errorType: 'silent',
      },
    );
  }

  static async addToList({
    id,
    status = BookmarkStatus.OnHold,
  }: AddBookmarkArgs): Promise<MangaBookmark> {
    const fetcher = new Responser();
    return await fetcher.fetchOne(MANGA_BOOKMARK_APIS.addToList.url(id), {
      options: MANGA_BOOKMARK_APIS.addToList.options({ id, status }),
      defaultErrorMsg: 'فشل إضافة الإشارة المرجعية للمانجا',
    });
  }

  static async removeFromList({ id }: { id: string }): Promise<object> {
    const fetcher = new Responser();
    return await fetcher.fetchOne(MANGA_BOOKMARK_APIS.removeFromList.url(id), {
      options: MANGA_BOOKMARK_APIS.removeFromList.options,
      defaultErrorMsg: 'فشل إزالة الإشارة المرجعية للمانجا',
    });
  }

  static async updateStatus({
    id,
    status,
  }: {
    id: string;
    status: BookmarkStatus;
  }): Promise<MangaBookmark> {
    const fetcher = new Responser();
    return await fetcher.fetchOne(MANGA_BOOKMARK_APIS.updateStatus.url(id), {
      options: MANGA_BOOKMARK_APIS.updateStatus.options({ id, status }),
      defaultErrorMsg: 'فشل تحديث حالة الإشارة المرجعية للمانجا',
    });
  }
}
