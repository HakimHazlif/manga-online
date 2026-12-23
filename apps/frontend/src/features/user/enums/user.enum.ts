import { UserStatus } from '@manga-online/contracts';

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  [UserStatus.active]: 'نشط',
  [UserStatus.inactive]: 'معطّل',
  [UserStatus.banned]: 'محظور',
};

export const USER_STATUS_HINTS: Record<UserStatus, string> = {
  [UserStatus.active]: 'يستطيع المستخدم تسجيل الدخول واستخدام الموقع',
  [UserStatus.inactive]: 'حساب معطّل: لا يستطيع المستخدم تسجيل الدخول',
  [UserStatus.banned]: 'حساب محظور بسبب انتهاك الشروط: يُنهى تسجيل دخوله فوراً',
};
