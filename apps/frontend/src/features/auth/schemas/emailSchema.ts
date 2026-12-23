import { MIN_PASSWORD_LENGTH } from '@/constants/lengths';
import * as yup from 'yup';

export const emailSchema = yup.object({
  email: yup
    .string()
    .required('البريد الالكتروني مطلوب')
    .email('بريدك الالكتروني غير صالح')
    .trim(),
  password: yup
    .string()
    .required('كلمة المرور مطلوبة')
    .min(
      MIN_PASSWORD_LENGTH,
      `يجب أن لا تقل كلمة المرور عن ${MIN_PASSWORD_LENGTH} ${MIN_PASSWORD_LENGTH > 10 ? 'رمزا' : 'رموز'}`,
    )
    .matches(/^[a-zA-Z0-9]+$/, 'يجب أن تحتوي كلمة المرور على حروف وأرقام معا'),
});

export type EmailFormData = yup.InferType<typeof emailSchema>;
