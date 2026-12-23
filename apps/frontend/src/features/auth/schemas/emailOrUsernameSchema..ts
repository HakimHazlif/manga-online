import * as yup from 'yup';

export const emailOrUsernameSchema = yup.object({
  email: yup
    .string()
    .required('البريد الالكتروني أو اسم المستخدم مطلوب')
    .trim(),
});

export type PasswordForgetData = yup.InferType<typeof emailOrUsernameSchema>;
