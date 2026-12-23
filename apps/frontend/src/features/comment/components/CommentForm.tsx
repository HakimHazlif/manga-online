import { CommentFormData } from '@/features/comment/schemas/commentSchema';
import { ErrorMessage, Form, useFormikContext } from 'formik';
import { ChangeEvent, Dispatch, SetStateAction, useEffect } from 'react';
import CommentInput from '../../../components/ui/inputs/CommentInput';
import { ClientImage } from '@/features/user/types/clientImage';
import CommentImagesGalury from '@/features/comment/components/CommentImagesGalury';
import { MAX_AVATAR_SIZE } from '@/features/user/utils/avatarSize.constant';

const CommentForm = ({
  addCancelButton = false,
  images,
  setImages,
}: {
  rows?: number;
  addCancelButton?: boolean;
  images: ClientImage[];
  setImages: Dispatch<SetStateAction<ClientImage[]>>;
}) => {
  const { errors, setErrors, values } = useFormikContext<CommentFormData>();

  function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target?.files || []);
    const maxSizeByMB = MAX_AVATAR_SIZE / (1024 * 1024);

    if (images.length > 10) {
      setErrors({
        ...errors,
        images: 'الحد الأقصى لعدد الصور المرفوعة هو 10 صور',
      });
      return;
    }

    if (files.length + images.length > 10) {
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

      const reader = new FileReader();
      reader.onload = (e) => {
        setImages((prevImage) => [
          ...prevImage,
          {
            file,
            imageUrl: e.target?.result,
            id: String(Date.now() + Math.random()),
          },
        ]);
      };
      reader.readAsDataURL(file);
    });

    // console.log(images);
    e.target.value = '';
  }

  function handleRemoveImage(id: string) {
    setImages((prev) => prev.filter((img) => img.id !== id));
  }

  useEffect(() => {
    values.images = images.map((img) => img.file);
  }, [values, images]);

  return (
    <Form>
      {images.length > 0 && (
        <CommentImagesGalury
          images={images}
          handleRemoveImage={handleRemoveImage}
        />
      )}

      <CommentInput
        id="content"
        label="تعليق المستخدم"
        placeholder="شارك أفكارك حول هذا الفصل..."
        rows={1}
        // maxLength={MAX_COMMENT_LENGTH}
        handleImageUpload={handleImageUpload}
        addCancelButton={addCancelButton}
      />

      <div className="mx-5 mt-1">
        <ErrorMessage
          name="content"
          component="p"
          className="text-sm text-red-600"
        />
        {!errors.content && (
          <ErrorMessage
            name="images"
            component="p"
            className="text-sm text-red-600"
          />
        )}
      </div>
    </Form>
  );
};

export default CommentForm;
