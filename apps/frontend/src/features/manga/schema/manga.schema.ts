import * as yup from 'yup';

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Mirrors CreateCategoryDto of the backend.
export const CATEGORY_NAME_LENGTH = { min: 2, max: 50 };
export const CATEGORY_SLUG_LENGTH = { min: 2, max: 50 };

const optionalText = (min: number, max: number) =>
  yup
    .string()
    .trim()
    .test(
      'length',
      `يجب أن يكون بين ${min} و${max} حرفا`,
      (value) => !value || (value.length >= min && value.length <= max),
    );

const newCategorySchema = yup.object({
  name: yup.string().trim().required(),
  slug: yup.string().trim().required(),
});

/** The same fields create and edit a manga. */
export const mangaSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('اسم المانجا مطلوب')
    .min(2, 'الاسم يجب أن لا يقل عن حرفين')
    .max(250, 'الاسم يجب أن لا يزيد عن 250 حرفا'),
  slug: yup
    .string()
    .trim()
    .required('المعرّف (slug) مطلوب')
    .matches(
      SLUG_PATTERN,
      'استخدم أحرفا إنجليزية صغيرة وأرقاما تفصل بينها شرطة (-)',
    ),
  statusId: yup.string().required('اختر حالة المانجا'),
  // Optional: Formik validates an empty select as `undefined`.
  typeId: yup.string(),
  author: optionalText(2, 250),
  artist: optionalText(2, 250),
  otherNames: optionalText(2, 250),
  releaseDate: yup
    .string()
    .trim()
    .matches(/^[0-9]*$/, 'سنة الإصدار يجب أن تحتوي على أرقام فقط'),
  summary: optionalText(10, 5000),
  caution: yup.boolean().required(),
  hot: yup.boolean().required(),
  categoryIds: yup.array(yup.string().required()).required(),
  // Categories to create on submit (needs `add_category`).
  newCategories: yup.array(newCategorySchema).required(),
});

export type MangaFormData = yup.InferType<typeof mangaSchema>;
export type NewCategory = yup.InferType<typeof newCategorySchema>;

/** The form field each tab owns, so the dialog can flag a tab with errors. */
export const TAB_FIELDS = {
  info: [
    'name',
    'slug',
    'statusId',
    'typeId',
    'author',
    'artist',
    'otherNames',
    'releaseDate',
    'summary',
  ],
  categories: ['categoryIds', 'newCategories'],
  cover: [],
  settings: ['caution', 'hot'],
} as const satisfies Record<string, readonly (keyof MangaFormData)[]>;

export type MangaFormTab = keyof typeof TAB_FIELDS;
