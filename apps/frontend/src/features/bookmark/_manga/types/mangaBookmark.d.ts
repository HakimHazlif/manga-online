import { BookmarkStatus } from '../../enums/bookmarkStatus';

export interface MangaBookmark {
  id: string;
  userId: string;
  mangaId: string;
  status: BookmarkStatus;
  createdAt: Date;
  updatedAt: Date;
}
