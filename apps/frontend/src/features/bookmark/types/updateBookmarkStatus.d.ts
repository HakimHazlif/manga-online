import { BookmarkStatus } from '@manga-online/contracts';

export type UpdateBookmarkStatusArgs = {
  id: string;
  status: BookmarkStatus;
};
