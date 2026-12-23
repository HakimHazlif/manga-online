import { useCommentContext } from '@/context/CommentsProvider.context';
import { useUpdateComment } from '@/features/comment/hooks/useUpdateComment';
import {
  CommentFormData,
  commentSchema,
} from '@/features/comment/schemas/commentSchema';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
import UpdateCommentForm from './UpdateCommentForm';
import { useComment } from '@/features/comment/hooks/useComment.hook';

const UpdateCommentFormik = ({
  commentId,
  rows = 4,
}: {
  rows?: number;
  addCancelButton?: boolean;
  commentId: string;
}) => {
  const { comment, isLoading } = useComment(commentId);
  const { setOpenCommentUpdate, referenceId } = useCommentContext();
  const { updateComment } = useUpdateComment();

  if (!comment && !isLoading) {
    toast.error('حدث خطأ ما. أعد المحاولة لاحقا');
  }

  return (
    <Formik
      enableReinitialize={true}
      initialValues={{
        content: comment?.content || '',
      }}
      validationSchema={commentSchema}
      onSubmit={(
        updatedComment: CommentFormData,
        { setSubmitting, resetForm },
      ) => {
        if (!referenceId) {
          toast.error('حدث خطأ ما. رجاء أعد المحاولة لاحقا');
          setSubmitting(false);
          return;
        }

        // it may a user changed only images
        if (updatedComment.content.trim() === comment?.content.trim()) {
          resetForm();
          setOpenCommentUpdate(null);
          setSubmitting(false);
          toast.success('تم تعديل التعليق بنجاح');
          return;
        }

        updateComment(
          {
            content: updatedComment.content,
            commentId: commentId,
            referenceId,
          },
          {
            onSuccess: () => {
              resetForm();
              setOpenCommentUpdate(null);
              toast.success('تم تعديل التعليق بنجاح');
            },
          },
        );

        setSubmitting(false);
      }}
    >
      <UpdateCommentForm
        comment={comment}
        isCommentLoading={isLoading}
        rows={rows}
      />
    </Formik>
  );
};

export default UpdateCommentFormik;
