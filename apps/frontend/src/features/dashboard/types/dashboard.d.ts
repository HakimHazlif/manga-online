import { MemeberUser } from '@/features/user/types/user';

/** A total with the number of records created in the last 30 days. */
export interface CountStat {
  total: number;
  recent: number;
}

export interface DashboardStats {
  manga: CountStat;
  chapters: CountStat;
  pages: CountStat;
  users: CountStat;
  views: number;
  comments: number;
  favorites: number;
  bookmarks: number;
  rating: {
    average: number;
    count: number;
  };
}

export interface MonthlyGrowth {
  /** Format: YYYY-MM */
  month: string;
  manga: number;
  chapters: number;
  users: number;
}
