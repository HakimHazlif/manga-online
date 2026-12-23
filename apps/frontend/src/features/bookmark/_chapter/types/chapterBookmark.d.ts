import { BookmarkStatus } from '../../enums/bookmarkStatus';

export interface ChapterBookmark {
  id: string;
  userId: string;
  chapterId: string;
  status: BookmarkStatus;
  createdAt: Date;
  updatedAt: Date;
}
