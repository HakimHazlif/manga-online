import * as yup from 'yup';
import { SLUG_PATTERN } from '@/features/manga/schema/manga.schema';

// Mirrors CreateChapterDto / UpdateChapterDto on the backend.
export const updateChapterSchema = yup.object({
  number: yup
    .string()
    .trim()
    .required('رقم الفصل مطلوب')
    .matches(
      /^\d+(\.\d+)?$/,
      'رقم الفصل يجب أن يكون رقما موجبا (مثل 10 أو 10.5)',
    ),
  slug: yup
    .string()
    .trim()
    .required('المعرّف (slug) مطلوب')
    .min(1, 'المعرّف يجب أن لا يقل عن حرف واحد')
    .max(250, 'المعرّف يجب أن لا يزيد عن 250 حرفا')
    .matches(
      SLUG_PATTERN,
      'استخدم أحرفا إنجليزية صغيرة وأرقاما تفصل بينها شرطة (-)',
    ),
  name: yup
    .string()
    .trim()
    .test(
      'length',
      'العنوان يجب أن يكون بين 3 و250 حرفا',
      (value) => !value || (value.length >= 3 && value.length <= 250),
    ),
  volume: yup
    .string()
    .trim()
    .matches(/^([1-9]\d*)?$/, 'رقم المجلد يجب أن يكون عددا صحيحا موجبا'),
});

export const createChapterSchema = updateChapterSchema.shape({
  mangaId: yup.string().required('اختر المانجا'),
});

export type ChapterFormData = yup.InferType<typeof createChapterSchema>;
