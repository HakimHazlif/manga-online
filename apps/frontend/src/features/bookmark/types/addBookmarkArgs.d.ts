import { BookmarkStatus } from '../enums/bookmarkStatus';

export type AddBookmarkArgs = {
  id: string;
  status?: BookmarkStatus;
};
