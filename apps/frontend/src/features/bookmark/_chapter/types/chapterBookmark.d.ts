import { BookmarkStatus } from '@manga-online/contracts';

export interface ChapterBookmark {
  id: string;
  userId: string;
  chapterId: string;
  status: BookmarkStatus;
  createdAt: Date;
  updatedAt: Date;
}
