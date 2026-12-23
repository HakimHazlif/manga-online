import {
  MAX_USERNAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  MIN_USERNAME_LENGTH,
} from '@/features/user/utils/fieldLengths.constant';
import * as yup from 'yup';

export const updateUsernameSchema = yup.object({
  username: yup
    .string()
    .required('اسم المستخدم مطلوب')
    .min(
      MIN_USERNAME_LENGTH,
      `كلمة المرور يجب أن لا تقل على ${MIN_USERNAME_LENGTH} ${MIN_USERNAME_LENGTH > 10 ? 'حرفا' : 'أحرف'}`,
    )
    .max(
      MAX_USERNAME_LENGTH,
      `كلمة المرور يجب أن لا تزيد عن ${MAX_USERNAME_LENGTH} ${MAX_USERNAME_LENGTH > 10 ? 'حرفا' : 'أحرف'}`,
    ),
  currentPassword: yup
    .string()
    .required('كلمة المرور مطلوبة')
    .min(
      MIN_PASSWORD_LENGTH,
      `كلمة المرور يجب أن لا تقل على ${MIN_PASSWORD_LENGTH} ${MIN_PASSWORD_LENGTH > 10 ? 'رمزا' : 'رموز'}`,
    ),
});

export type UpdateUsernameFormData = yup.InferType<typeof updateUsernameSchema>;
