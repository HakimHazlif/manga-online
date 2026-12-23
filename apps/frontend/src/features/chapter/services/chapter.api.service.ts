import { Responser } from '@/lib/api/fetcher';
import { Chapter } from '@/features/chapter/types/chapter';
import { unstable_cache } from 'next/cache';
import { CHAPTER_APIS } from '../apis/chapter.api';
import { Manga } from '@/features/manga/types/manga';
import { ClientResponser } from '@/lib/api/clientResponse';
import {
  CreateChapterPayload,
  ManagedChapter,
  ManagedPage,
  SyncPagesPayload,
  UpdateChapterPayload,
} from '../types/chapterManagement';
import {
  ChapterListParams,
  toChapterListQuery,
} from '../utils/chapterListParams';

export class ChapterApiService {
  static DEFAULT_ERROR_MSG: string = 'فشل في جلب الفصل';

  static async getRecent(): Promise<(Chapter & { manga: Manga })[]> {
    const { url, options } = CHAPTER_APIS.getRecent;

    return await new Responser().fetchOne<(Chapter & { manga: Manga })[]>(url, {
      options,
      defaultErrorMsg: 'فشل الحصول على أحدث الفصول',
    });
  }

  static async getFirst(mangaId: string): Promise<Chapter> {
    const fetcher = new Responser();
    const res = await fetcher.fetchMany<Chapter>(
      CHAPTER_APIS.getFirst.url(mangaId),
      { options: CHAPTER_APIS.getFirst.options },
    );

    return res.data[0];
  }

  private static async getBySlugs(slugs: {
    mangaSlug: string;
    chapterSlug: string;
  }): Promise<Chapter> {
    const fetcher = new Responser();
    return await fetcher.fetchOne(CHAPTER_APIS.getBySlugs.url(slugs), {
      options: CHAPTER_APIS.getBySlugs.options,
    });
  }

  static getCachedChapter({
    chapterSlug,
    mangaSlug,
  }: {
    chapterSlug: string;
    mangaSlug: string;
  }): () => Promise<Chapter> {
    return unstable_cache(
      async () => this.getBySlugs({ chapterSlug, mangaSlug }),
      [chapterSlug],
      {
        tags: ['chapters'],
        revalidate: 1800,
      },
    );
  }

  // Dashboard management requests

  static getMine(params: ChapterListParams) {
    const { url, options } = CHAPTER_APIS.getMine;

    return new ClientResponser().fetchMany<ManagedChapter>(
      url(toChapterListQuery(params)),
      { options, defaultErrorMsg: 'فشل الحصول على الفصول' },
    );
  }

  static getPages(id: string) {
    const { url, options } = CHAPTER_APIS.getPages;

    return new ClientResponser().fetchOne<ManagedPage[]>(url(id), {
      options,
      defaultErrorMsg: 'فشل الحصول على صفحات الفصل',
    });
  }

  static create({ images, ...fields }: CreateChapterPayload) {
    const { url, options } = CHAPTER_APIS.create;
    const body = new FormData();

    Object.entries(fields).forEach(([key, value]) => {
      if (value !== undefined) body.append(key, String(value));
    });
    images.forEach((image) => body.append('images', image));

    return new ClientResponser().fetchOne<Chapter>(url, {
      options: options(body),
      defaultErrorMsg: 'فشل إضافة الفصل',
    });
  }

  static update({ id, body }: UpdateChapterPayload) {
    const { url, options } = CHAPTER_APIS.update;

    return new ClientResponser().fetchOne<Chapter>(url(id), {
      options: options(body),
      defaultErrorMsg: 'فشل تعديل الفصل',
    });
  }

  static syncPages({ chapterId, order, images }: SyncPagesPayload) {
    const { url, options } = CHAPTER_APIS.syncPages;
    const body = new FormData();

    body.append('order', JSON.stringify(order));
    images.forEach((image) => body.append('images', image));

    return new ClientResponser().fetchOne<ManagedPage[]>(url(chapterId), {
      options: options(body),
      defaultErrorMsg: 'فشل حفظ صفحات الفصل',
    });
  }

  static delete(id: string) {
    const { url, options } = CHAPTER_APIS.delete;

    return new ClientResponser().fetchOne<object>(url(id), {
      options,
      defaultErrorMsg: 'فشل حذف الفصل',
    });
  }
}
