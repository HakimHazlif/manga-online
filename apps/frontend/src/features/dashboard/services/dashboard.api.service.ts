import { Responser } from '@/lib/api/fetcher';
import { DASHBOARD_API } from '../apis/dashboard.api';
import { DashboardStats, MonthlyGrowth } from '@manga-online/contracts';
import { RecentComment } from '@/features/comment/types/recentComments';

export class DashboardApiService {
  static getStats() {
    const { url, options } = DASHBOARD_API.getStats;

    return this.request<DashboardStats>(
      url,
      options,
      'فشل الحصول على إحصائيات لوحة التحكم',
    );
  }

  static getGrowth(months: number) {
    const { url, options } = DASHBOARD_API.getGrowth;

    return this.request<MonthlyGrowth[]>(
      url(months),
      options,
      'فشل الحصول على إحصائيات النمو',
    );
  }

  static getRecentComments() {
    const { url, options } = DASHBOARD_API.getRecentComments;

    return this.request<RecentComment[]>(
      url,
      options,
      'فشل الحصول على أحدث التعليقات',
    );
  }

  private static request<T>(
    url: string,
    options: RequestInit,
    defaultErrorMsg: string,
  ) {
    return new Responser().fetchOne<T>(url, { options, defaultErrorMsg });
  }
}
