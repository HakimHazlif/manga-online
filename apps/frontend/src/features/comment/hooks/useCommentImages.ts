import { MAX_AVATAR_SIZE } from '@/features/user/utils/avatarSize.constant';
import { Comment } from '../types/comment';
import { useComments } from './useComment';
import { useFormikContext } from 'formik';
import { CommentFormData } from '../schemas/commentSchema';
import { ChangeEvent } from 'react';
import { useCommentContext } from '@/context/CommentsProvider.context';

export function useCommentImagesManagement(comment: Comment) {
  const { referenceId } = useCommentContext();

  const { useAddImages, useDeleteImages } = useComments();
  const { mutate: addCommentImage, isPending: isAdding } = useAddImages();
  const { mutate: deleteCommentImage, isPending: isDeleting } =
    useDeleteImages();

  const { errors, touched, setErrors } = useFormikContext<CommentFormData>();

  function handleUploadImage(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target?.files || []);
    const maxSizeByMB = MAX_AVATAR_SIZE / (1024 * 1024);

    if (comment?.images.length > 10) {
      setErrors({
        ...errors,
        images: 'الحد الأقصى لعدد الصور المرفوعة هو 10 صور',
      });
      return;
    }

    if (files.length + comment?.images.length > 10) {
      setErrors({
        ...errors,
        images: 'لا يمكنك رفع أكثر من 10 صور في المرة الواحدة',
      });
      return;
    }

    files.forEach((file) => {
      if (file.size > MAX_AVATAR_SIZE) {
        setErrors({
          ...errors,
          images: `يجب أن يكون حجم الملف أقل من ${maxSizeByMB}MB`,
        });
        return;
      }

      const allowedTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
      ];
      if (!allowedTypes.includes(file.type)) {
        setErrors({
          ...errors,
          images: 'نوع الملف غير مدعوم. استخدم JPG, PNG, أو WebP',
        });
        return;
      }
    });

    if (referenceId)
      addCommentImage({
        images: files,
        referenceId,
        commentId: comment.id,
      });

    e.target.value = '';
  }

  function handleRemoveImage(id: string) {
    const image = comment?.images.find((img) => img.id === id);

    if (image && referenceId)
      deleteCommentImage({
        images: [image],
        referenceId,
        commentId: comment.id,
      });
  }

  return {
    handleRemoveImage,
    handleUploadImage,
    isAdding,
    isDeleting,
    isPending: isAdding || isDeleting,
    errors,
    touched,
  };
}
