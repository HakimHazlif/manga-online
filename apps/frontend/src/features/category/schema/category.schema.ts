import * as yup from 'yup';
import {
  CATEGORY_NAME_LENGTH,
  CATEGORY_SLUG_LENGTH,
  SLUG_PATTERN,
} from '@/features/manga/schema/manga.schema';

// Mirrors CreateCategoryDto / UpdateCategoryDto on the backend.
export const categorySchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('اسم التصنيف مطلوب')
    .min(
      CATEGORY_NAME_LENGTH.min,
      `الاسم يجب أن لا يقل عن ${CATEGORY_NAME_LENGTH.min} أحرف`,
    )
    .max(
      CATEGORY_NAME_LENGTH.max,
      `الاسم يجب أن لا يزيد عن ${CATEGORY_NAME_LENGTH.max} حرفا`,
    ),
  slug: yup
    .string()
    .trim()
    .required('المعرّف (slug) مطلوب')
    .min(
      CATEGORY_SLUG_LENGTH.min,
      `المعرّف يجب أن لا يقل عن ${CATEGORY_SLUG_LENGTH.min} أحرف`,
    )
    .max(
      CATEGORY_SLUG_LENGTH.max,
      `المعرّف يجب أن لا يزيد عن ${CATEGORY_SLUG_LENGTH.max} حرفا`,
    )
    .matches(
      SLUG_PATTERN,
      'استخدم أحرفا إنجليزية صغيرة وأرقاما تفصل بينها شرطة (-)',
    ),
});

export type CategoryFormData = yup.InferType<typeof categorySchema>;
