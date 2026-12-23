import * as yup from 'yup';
import { MAX_COMMENT_LENGTH } from '../utils/fieldLengths.constant';

export const commentSchema = yup.object({
  content: yup
    .string()
    .required('التعليق مطلوب')
    .max(
      MAX_COMMENT_LENGTH,
      `لا يجب أن يزيد التعليق عن ${MAX_COMMENT_LENGTH} ${MAX_COMMENT_LENGTH > 10 ? 'حرفا' : 'أحرف'}`,
    ),
  images: yup
    .array()
    .of(
      yup
        .mixed<File>()
        .test('file-required', 'ملف غير صالح', (value) => value instanceof File)
        .test('file-size', 'الحدّ الأقصى 5MB', (value) =>
          value ? value.size <= 5 * 1024 * 1024 : true,
        )
        .test('file-type', 'صيغة غير مدعومة', (value) =>
          value
            ? ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(
                value.type,
              )
            : true,
        )
        .nullable(),
    )
    .optional()
    .max(10, 'لا يمكنك رفع أكثر من 10 صور'),
});

export type CommentFormData = yup.InferType<typeof commentSchema>;
