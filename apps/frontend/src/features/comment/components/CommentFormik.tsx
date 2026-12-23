'use client';

import {
  CommentFormData,
  commentSchema,
} from '@/features/comment/schemas/commentSchema';
import { Formik } from 'formik';
import { useAddComment } from '@/features/comment/hooks/useAddComment';
import { useCommentContext } from '@/context/CommentsProvider.context';
import CommentForm from './CommentForm';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { ClientImage } from '@/features/user/types/clientImage';

const CommentFormik = ({
  rows = 4,
  addCancelButton = false,
  commentId = undefined,
  isReply = false,
}: {
  rows?: number;
  addCancelButton?: boolean;
  commentId?: string;
  isReply?: boolean;
}) => {
  const { setOpenCommentField, referenceId } = useCommentContext();
  const { createComment } = useAddComment();
  const [images, setImages] = useState<ClientImage[]>([]);

  // TODO: add other condition when the mode is development
  if (!referenceId)
    throw new Error(
      'referenceId is undefined. call setReferenceId first within CommentContextProvider',
    );

  return (
    <Formik
      initialValues={{
        content: '',
        images: [],
      }}
      validationSchema={commentSchema}
      onSubmit={(
        newUserComment: CommentFormData,
        { setSubmitting, resetForm },
      ) => {
        if (isReply && !commentId) {
          toast.error('حدث خطأ ما. رجاء أعد المحاولة');
          setSubmitting(false);
          return;
        }

        if (!referenceId) {
          toast.error('حدث خطأ ما. رجاء أعد المحاولة');
          setSubmitting(false);
          return;
        }

        createComment(
          {
            content: newUserComment.content,
            images: newUserComment.images,
            referenceId,
            parentId: commentId, // commentId here serves as parentId
          },
          {
            onSuccess: () => {
              resetForm();
              setImages([]);
              setOpenCommentField(null);
            },
          },
        );

        setSubmitting(false);
      }}
    >
      <CommentForm
        rows={rows}
        addCancelButton={addCancelButton}
        images={images}
        setImages={setImages}
      />
    </Formik>
  );
};

export default CommentFormik;
