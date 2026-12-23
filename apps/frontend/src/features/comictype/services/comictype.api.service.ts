import { ClientResponser } from '@/lib/api/clientResponse';
import { COMICTYPE_API } from '../apis/comictype.api';
import { Comictype, ComictypeBody, ManagedComictype } from '../types/comictype';

export class ComictypeApiService {
  static async getAll(): Promise<Comictype[]> {
    const { url, options } = COMICTYPE_API.getAll;

    const { data } = await new ClientResponser().fetchMany<Comictype>(url, {
      options,
      defaultErrorMsg: 'فشل الحصول على أنواع المانجا',
    });

    return data;
  }

  static getManaged(page: number) {
    const { url, options } = COMICTYPE_API.getManaged;

    return new ClientResponser().fetchMany<ManagedComictype>(url(page), {
      options: { ...options, credentials: 'include' },
      defaultErrorMsg: 'فشل الحصول على أنواع المانجا',
    });
  }

  static create(body: ComictypeBody) {
    const { url, options } = COMICTYPE_API.create;

    return new ClientResponser().fetchOne<Comictype>(url, {
      options: options(body),
      defaultErrorMsg: 'فشل إضافة النوع',
    });
  }

  static update(id: string, body: ComictypeBody) {
    const { url, options } = COMICTYPE_API.update;

    return new ClientResponser().fetchOne<Comictype>(url(id), {
      options: options(body),
      defaultErrorMsg: 'فشل تعديل النوع',
    });
  }

  static delete(id: string) {
    const { url, options } = COMICTYPE_API.delete;

    return new ClientResponser().fetchOne<object>(url(id), {
      options,
      defaultErrorMsg: 'فشل حذف النوع',
    });
  }
}
