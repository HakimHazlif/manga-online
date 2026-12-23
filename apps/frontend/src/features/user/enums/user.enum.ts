export enum ThemeStatus {
  Light = 'light',
  Dark = 'dark',
}

/** Mirrors the backend `UserStatus` enum. */
export enum UserStatus {
  Active = 'active',
  Inactive = 'inactive',
  Banned = 'banned',
}

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  [UserStatus.Active]: 'نشط',
  [UserStatus.Inactive]: 'معطّل',
  [UserStatus.Banned]: 'محظور',
};

export const USER_STATUS_HINTS: Record<UserStatus, string> = {
  [UserStatus.Active]: 'يستطيع المستخدم تسجيل الدخول واستخدام الموقع',
  [UserStatus.Inactive]: 'حساب معطّل: لا يستطيع المستخدم تسجيل الدخول',
  [UserStatus.Banned]: 'حساب محظور بسبب انتهاك الشروط: يُنهى تسجيل دخوله فوراً',
};
