'use client';

import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';

const OAuthSettingsNotice = () => {
  const userData = useAppSelector(user);

  const provider = userData.authProvider?.replace(/^./, (c) => c.toUpperCase());

  return (
    <section>
      <div className="flex items-start gap-3 p-4 rounded-lg bg-surface-2">
        <span className="text-xl flex-shrink-0">ℹ️</span>
        <div>
          <p className="m-0 mb-2 font-semibold text-color-3">
            تم تسجيل الدخول عبر {provider}
          </p>
          <p className="m-0 text-sm leading-relaxed text-color-4">
            لا يمكنك تغيير البريد الإلكتروني أو كلمة المرور لحسابات OAuth. يتم
            إدارة هذه الإعدادات من خلال مزود الخدمة الخاص بك.
          </p>
        </div>
      </div>
    </section>
  );
};

export default OAuthSettingsNotice;
