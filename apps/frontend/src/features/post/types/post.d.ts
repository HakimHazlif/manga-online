import { MemeberUser } from '@/features/user/types/user';

export interface RecentPost {
  id: string;
  title: string;
  createdAt: string;
  user: MemeberUser;
  manga: {
    name: string;
    slug: string;
  } | null;
  commentsCount: number;
}
