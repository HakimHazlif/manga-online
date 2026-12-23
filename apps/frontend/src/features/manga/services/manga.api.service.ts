import { Responser } from '@/lib/api/fetcher';
import { Chapter } from '@/features/chapter/types/chapter';
import {
  CreateMangaPayload,
  Manga,
  MangaStatus,
  UpdateMangaBody,
  UpdateMangaPayload,
} from '@/features/manga/types/manga';
import { MANGA_API } from '../apis/manga.apis';
import { ClientResponser } from '@/lib/api/clientResponse';
import { MangaStaticsWithViews } from '@manga-online/contracts';
import { toMangaFormData } from '../utils/toMangaFormData';
import { ManagedChapter } from '@/features/chapter/types/chapterManagement';
import {
  ChapterListParams,
  toChapterListQuery,
} from '@/features/chapter/utils/chapterListParams';
import { MangaListParams, toMangaListQuery } from '../utils/mangaListParams';

export class MangaApiService {
  static DEFAULT_ERROR_MSG: string = 'فشل في جلب المانغا';

  static getStatuses() {
    // fields: { id, label, count: how many related manga }
    const { url, options } = MANGA_API.getStatuses;

    return new Responser().fetchOne<(MangaStatus & { mangaCount: number })[]>(
      url,
      {
        options,
        defaultErrorMsg: 'فشل الحصول على حالات المانجا',
      },
    );
  }

  static async getAllChapters(managSlug: string) {
    const fetcher = new Responser();

    return await fetcher.fetchOne<Chapter[]>(
      MANGA_API.getAllChapters.url(managSlug),
      { options: MANGA_API.getAllChapters.options },
    );
  }

  static async getChapters(args: {
    mangaSlug: string;
    sortOrder: 'ASC' | 'DESC';
    currentPage: number;
  }) {
    const fetcher = new Responser();

    return await fetcher.fetchMany<Chapter>(MANGA_API.getChapters.url(args), {
      options: MANGA_API.getChapters.options,
    });
  }

  static async getPopular(): Promise<Manga[]> {
    const fetcher = new Responser();
    const result = await fetcher.fetchMany<Manga>(MANGA_API.getPopular.url, {
      options: MANGA_API.getPopular.options,
      defaultErrorMsg: this.DEFAULT_ERROR_MSG,
    });

    return result.data;
  }

  /** For the dashboard: unlike `getPopular`, it is never served from a cache. */
  static async getPopularLive(): Promise<Manga[]> {
    const { url, options } = MANGA_API.getPopularLive;
    const result = await new ClientResponser().fetchMany<Manga>(url, {
      options,
      defaultErrorMsg: this.DEFAULT_ERROR_MSG,
    });

    return result.data;
  }

  static async getHot(): Promise<Manga[]> {
    const fetcher = new ClientResponser();
    return await fetcher.fetchOne<Manga[]>(MANGA_API.getHot.url, {
      options: MANGA_API.getHot.options,
      defaultErrorMsg: this.DEFAULT_ERROR_MSG,
    });
  }

  static async getBySlug(slug: string): Promise<Manga> {
    const fetcher = new Responser();
    return await fetcher.fetchOne(MANGA_API.getBySlug.url(slug), {
      options: MANGA_API.getBySlug.options,
      defaultErrorMsg: this.DEFAULT_ERROR_MSG,
    });
  }

  static async getStats(id: string): Promise<MangaStaticsWithViews> {
    const fetcher = new ClientResponser();
    return await fetcher.fetchOne(MANGA_API.getStats.url(id), {
      options: MANGA_API.getStats.options,
    });
  }

  static getByUser(params: MangaListParams) {
    const { url, options } = MANGA_API.getByUser;

    return new ClientResponser().fetchMany<Manga>(
      url(toMangaListQuery(params)),
      {
        options,
        defaultErrorMsg: 'فشل الحصول على المانجا الخاصة بك',
      },
    );
  }

  /** One manga for its management page (the creator and the author included). */
  static getManaged(id: string) {
    const { url, options } = MANGA_API.getManaged;

    return new ClientResponser().fetchOne<Manga>(url(id), {
      options,
      defaultErrorMsg: 'فشل الحصول على المانجا',
    });
  }

  /** Every chapter of the manga, whoever created it. */
  static getManagedChapters(id: string, params: ChapterListParams) {
    const { url, options } = MANGA_API.getManagedChapters;

    return new ClientResponser().fetchMany<ManagedChapter>(
      url({ id, query: toChapterListQuery(params) }),
      { options, defaultErrorMsg: 'فشل الحصول على فصول المانجا' },
    );
  }

  static search(query: string) {
    const { url, options } = MANGA_API.search;

    return new ClientResponser().fetchMany<Manga>(url(query), {
      options,
      defaultErrorMsg: 'فشل البحث عن المانجا',
    });
  }

  static create(payload: CreateMangaPayload) {
    const { url, options } = MANGA_API.create;

    return new ClientResponser().fetchOne<Manga>(url, {
      options: options(toMangaFormData(payload)),
      defaultErrorMsg: 'فشل إضافة المانجا',
    });
  }

  static update({ id, body }: { id: string; body: UpdateMangaBody }) {
    const { url, options } = MANGA_API.update;

    return new ClientResponser().fetchOne<Manga>(url(id), {
      options: options(body),
      defaultErrorMsg: 'فشل تعديل المانجا',
    });
  }

  /** Update from the manga form: fields, categories and cover in one request. */
  static updateForm({
    id,
    payload,
  }: {
    id: string;
    payload: UpdateMangaPayload;
  }) {
    const { url, options } = MANGA_API.updateForm;

    return new ClientResponser().fetchOne<Manga>(url(id), {
      options: options(toMangaFormData(payload)),
      defaultErrorMsg: 'فشل تعديل المانجا',
    });
  }

  static delete(id: string) {
    const { url, options } = MANGA_API.delete;

    return new ClientResponser().fetchOne<object>(url(id), {
      options,
      defaultErrorMsg: 'فشل حذف المانجا',
    });
  }
}
