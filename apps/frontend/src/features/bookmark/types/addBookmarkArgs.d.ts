import { BookmarkStatus } from '@manga-online/contracts';

export type AddBookmarkArgs = {
  id: string;
  status?: BookmarkStatus;
};
