import { SetStateAction } from 'react';
import { Comment } from './comment';
import { CommentableTypes } from '@manga-online/contracts';

export interface CommentsContextType {
  openCommentField: string | null;
  setOpenCommentField: Dispatch<SetStateAction<string | null>>;
  openCommentUpdate: string | null;
  setOpenCommentUpdate: Dispatch<SetStateAction<string | null>>;
  parentId: string | undefined;
  setParentId: Dispatch<SetStateAction<string | undefined>>;
  commentRoute: CommentableTypes;
  setCommentRoute: Dispatch<SetStateAction<CommentableTypes>>;
  referenceId: string | undefined;
  setReferenceId: Dispatch<SetStateAction<string | undefined>>;
  // currentParentCommentId: string | undefined;
  // setCurrentParentCommentId: Dispatch<SetStateAction<string | undefined>>;
}
