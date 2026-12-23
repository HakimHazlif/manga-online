import { Responser } from '@/lib/api/fetcher';
import { POST_API } from '../apis/post.api';
import { RecentPost } from '../types/post';

export class PostApiService {
  static getRecent() {
    const { url, options } = POST_API.getRecent;

    return new Responser().fetchOne<RecentPost[]>(url, {
      options,
      defaultErrorMsg: 'فشل الحصول على أحدث المنشورات',
    });
  }
}
