import { MIN_PASSWORD_LENGTH } from '@/constants/lengths';
import * as yup from 'yup';

export const passwordResetSchema = yup.object({
  password: yup
    .string()
    .required('كلمة المرور مطلوبة')
    .min(
      MIN_PASSWORD_LENGTH,
      `يجب أن لا تقل كلمة المرور عن ${MIN_PASSWORD_LENGTH} ${MIN_PASSWORD_LENGTH > 10 ? 'رمزا' : 'رموز'}`,
    )
    .matches(/^[a-zA-Z0-9]+$/, 'يجب أن تحتوي كلمة المرور على حروف وأرقام معا'),
  confirmPassword: yup
    .string()
    .required('تأكيد كلمة المرور مطلوبة')
    .oneOf([yup.ref('password')], 'كلمتا المرور غير متطابقتين'),
});

export type PasswordResetData = yup.InferType<typeof passwordResetSchema>;
