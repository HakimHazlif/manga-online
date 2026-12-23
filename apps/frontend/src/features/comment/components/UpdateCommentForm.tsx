import { Comment } from '@/features/comment/types/comment';
import { ErrorMessage, Form } from 'formik';
import { useState } from 'react';
import CommentInput from '../../../components/ui/inputs/CommentInput';
import CommentImagesGalury from '@/features/comment/components/CommentImagesGalury';
import { useCommentImagesManagement } from '../hooks/useCommentImages';

const UpdateCommentForm = ({
  comment,
  rows = 4,
  isCommentLoading,
}: {
  comment: Comment;
  rows?: number;
  isCommentLoading: boolean;
}) => {
  const [isFocused, setIsFocused] = useState<boolean>(false);

  const { handleRemoveImage, handleUploadImage, errors, touched, isPending } =
    useCommentImagesManagement(comment);
  const isLoading = isPending || isCommentLoading;

  // TODO: enhance the UX of this component: add isLoading interface
  return (
    <Form
      className={`mt-1 rounded-md shadow-sm py-4 px-6 bg-surface-1 ${
        (errors.content && touched.content) || (errors.images && touched.images)
          ? 'border border-red-500'
          : ''
      } ${isFocused ? 'outline-primary-500' : 'outline-0'}`}
    >
      {comment?.images.length > 0 && (
        <CommentImagesGalury
          images={comment?.images}
          handleRemoveImage={handleRemoveImage}
        />
      )}

      <CommentInput
        id="content"
        label="تعليق المستخدم"
        placeholder={
          isCommentLoading
            ? 'جاري تحميل تعليقك...'
            : 'شارك أفكارك حول هذا الفصل...'
        }
        handleImageUpload={handleUploadImage}
        addCancelButton
      />

      <ErrorMessage
        name="content"
        component="p"
        className="mt-1 text-sm text-red-600"
      />
      {!errors.content && (
        <ErrorMessage
          name="images"
          component="p"
          className="mt-1 text-sm text-red-600"
        />
      )}
    </Form>
  );
};

export default UpdateCommentForm;
