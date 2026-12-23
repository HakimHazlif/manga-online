import { ClientResponser } from '@/lib/api/clientResponse';
import { Manga } from '@/features/manga/types/manga';
import {
  Category,
  CreateCategoryBody,
  ManagedCategory,
  UpdateCategoryBody,
} from '@manga-online/contracts';
import { CATEGORY_API } from '../apis/category.api';

export class CategoryApiService {
  static async getAll(): Promise<Category[]> {
    const { url, options } = CATEGORY_API.getAll;

    const { data } = await new ClientResponser().fetchMany<Category>(url, {
      options,
      defaultErrorMsg: 'فشل الحصول على التصنيفات',
    });

    return data;
  }

  static getManaged(page: number) {
    const { url, options } = CATEGORY_API.getManaged;

    return new ClientResponser().fetchMany<ManagedCategory>(url(page), {
      options,
      defaultErrorMsg: 'فشل الحصول على التصنيفات',
    });
  }

  static create(body: CreateCategoryBody) {
    const { url, options } = CATEGORY_API.create;

    return new ClientResponser().fetchOne<Category>(url, {
      options: options(body),
      defaultErrorMsg: 'فشل إضافة التصنيف',
    });
  }

  static update(id: string, body: UpdateCategoryBody) {
    const { url, options } = CATEGORY_API.update;

    return new ClientResponser().fetchOne<Category>(url(id), {
      options: options(body),
      defaultErrorMsg: 'فشل تعديل التصنيف',
    });
  }

  static async delete(id: string): Promise<void> {
    const { url, options } = CATEGORY_API.delete;

    await new ClientResponser().fetchOne(url(id), {
      options,
      defaultErrorMsg: 'فشل حذف التصنيف',
    });
  }

  static getManagedOne(id: string) {
    const { url, options } = CATEGORY_API.getManagedOne;

    return new ClientResponser().fetchOne<ManagedCategory>(url(id), {
      options,
      defaultErrorMsg: 'فشل الحصول على التصنيف',
    });
  }

  static getManagedManga(id: string, query: string) {
    const { url, options } = CATEGORY_API.getManagedManga;

    return new ClientResponser().fetchMany<Manga>(url({ id, query }), {
      options,
      defaultErrorMsg: 'فشل الحصول على مانجا التصنيف',
    });
  }

  static async bindManga(id: string, mangaId: string): Promise<void> {
    const { url, options } = CATEGORY_API.bindManga;

    await new ClientResponser().fetchOne(url({ id, mangaId }), {
      options,
      defaultErrorMsg: 'فشل ربط المانجا بالتصنيف',
    });
  }

  static async unbindManga(id: string, mangaId: string): Promise<void> {
    const { url, options } = CATEGORY_API.unbindManga;

    await new ClientResponser().fetchOne(url({ id, mangaId }), {
      options,
      defaultErrorMsg: 'فشل فك ارتباط المانجا بالتصنيف',
    });
  }

  static async unbindAllManga(id: string): Promise<void> {
    const { url, options } = CATEGORY_API.unbindAllManga;

    await new ClientResponser().fetchOne(url(id), {
      options,
      defaultErrorMsg: 'فشل فك ارتباط مانجا التصنيف',
    });
  }
}
