import { BookmarkStatus } from '@manga-online/contracts';

export interface MangaBookmark {
  id: string;
  userId: string;
  mangaId: string;
  status: BookmarkStatus;
  createdAt: Date;
  updatedAt: Date;
}
