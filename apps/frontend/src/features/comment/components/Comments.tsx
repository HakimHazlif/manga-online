'use client';

import UsersComments from './UsersComments';
import { useEffect } from 'react';
import { useCommentContext } from '@/context/CommentsProvider.context';
import CommentFormik from '@/features/comment/components/CommentFormik';
import { CommentableTypes } from '@/features/comment/enums/enums';
import CommentsHeader from './CommentsHeader';

const Comments = ({
  referenceId,
  type,
  isPopup = false,
}: {
  referenceId: string;
  type: CommentableTypes;
  isPopup?: boolean;
}) => {
  const { setReferenceId, setCommentRoute } = useCommentContext();

  useEffect(() => {
    setReferenceId(referenceId);
    setCommentRoute(type);
  }, [referenceId, type]);

  return (
    <article
      id="comments"
      className={
        isPopup
          ? 'flex flex-col h-full justify-between'
          : `rounded-xl py-6 sm:px-6 xs:px-4 px-2 border border-color-6/50`
      }
    >
      <div>
        <CommentsHeader />

        <UsersComments />
      </div>

      <section className="border-t border-color-6/50 pt-2">
        <CommentFormik />
      </section>
    </article>
  );
};

export default Comments;
