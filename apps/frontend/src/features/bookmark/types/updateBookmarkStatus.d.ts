import { BookmarkStatus } from '../enums/bookmarkStatus';

export type UpdateBookmarkStatusArgs = {
  id: string;
  status: BookmarkStatus;
};
