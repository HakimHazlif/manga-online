'use client';

import { CommentsContextType } from '@/features/comment/types/commentsContext';
import { createContext, ReactNode, useContext, useState } from 'react';
import { CommentableTypes } from '@/features/comment/enums/enums';

const CommentsContext = createContext<CommentsContextType | null>(null);

const CommentsContextProvider = ({ children }: { children: ReactNode }) => {
  const [openCommentField, setOpenCommentField] = useState<string | null>(null);
  const [openCommentUpdate, setOpenCommentUpdate] = useState<string | null>(
    null,
  );
  const [commentRoute, setCommentRoute] = useState<CommentableTypes>(
    CommentableTypes.manga,
  );
  const [parentId, setParentId] = useState<string | undefined>(undefined);
  const [referenceId, setReferenceId] = useState<string | undefined>(undefined);

  return (
    <CommentsContext.Provider
      value={{
        openCommentField,
        setOpenCommentField,
        openCommentUpdate,
        setOpenCommentUpdate,
        parentId,
        setParentId,
        commentRoute,
        setCommentRoute,
        referenceId,
        setReferenceId,
        // currentParentCommentId,
        // setCurrentParentCommentId,
      }}
    >
      {children}
    </CommentsContext.Provider>
  );
};

export const useCommentContext = () =>
  useContext(CommentsContext) as CommentsContextType;

export default CommentsContextProvider;
