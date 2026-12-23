import * as yup from 'yup';

// Mirrors CreateComictypeDto / UpdateComictypeDto on the backend.
export const comictypeSchema = yup.object({
  label: yup
    .string()
    .trim()
    .required('اسم النوع مطلوب')
    .min(2, 'اسم النوع يجب أن لا يقل عن حرفين')
    .max(250, 'اسم النوع يجب أن لا يزيد عن 250 حرفا'),
});

export type ComictypeFormData = yup.InferType<typeof comictypeSchema>;
