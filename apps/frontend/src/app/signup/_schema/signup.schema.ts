import {
  MAX_USERNAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  MIN_USERNAME_LENGTH,
} from '@/features/user/utils/fieldLengths.constant';
import * as yup from 'yup';

export const signupSchema = yup.object({
  username: yup
    .string()
    .required('اسم المستخدم مطلوب')
    .min(
      MIN_USERNAME_LENGTH,
      `يجب أن لا يقل الاسم الثاني عن ${MIN_USERNAME_LENGTH} ${MIN_USERNAME_LENGTH > 10 ? 'حرفا' : 'أحرف'}`,
    )
    .max(
      MAX_USERNAME_LENGTH,
      `يجب أن لا يزيد الاسم الثاني عن ${MAX_USERNAME_LENGTH} ${MAX_USERNAME_LENGTH > 10 ? 'حرفا' : 'أحرف'}`,
    )
    .trim(),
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
  confirmPassword: yup
    .string()
    .required('تأكيد كلمة المرور مطلوبة')
    .oneOf([yup.ref('password')], 'كلمتا المرور غير متطابقتين'),
});

export type SignupFormData = yup.InferType<typeof signupSchema>;
