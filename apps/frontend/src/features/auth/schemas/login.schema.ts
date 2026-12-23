import { MIN_PASSWORD_LENGTH } from '@/features/user/utils/fieldLengths.constant';
import * as yup from 'yup';

export const loginSchema = yup.object({
  email: yup.string().required('البريد الإلكتروني أو اسم المستخدم مطلوب'),
  password: yup
    .string()
    .min(
      MIN_PASSWORD_LENGTH,
      `كلمة المرور يجب أن لا تقل على ${MIN_PASSWORD_LENGTH} ${MIN_PASSWORD_LENGTH > 10 ? 'رمزا' : 'رموز'}`,
    )
    .required('كلمة المرور مطلوبة'),
});

export type LoginFormData = yup.InferType<typeof loginSchema>;
