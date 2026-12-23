'use client';

import { useAppDispatch } from '@/hooks/globalState.hook';
import { AuthApiService } from '@/features/auth/services/auth.api.service';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { PASSWORD_FORGOT, PASSWORD_RESET } from '@/config/route';

const AuthError = ({ error, email }: { error: string; email?: string }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const path = usePathname();
  const unverifiedUser = error.includes('حسابك غير مفعَّل بعد.') && email;
  const expiredToken =
    error.includes('Token غير صالح أو انتهت صلاحيته') &&
    path.split('/')[1] === PASSWORD_RESET.substring(1);

  return (
    <div className="w-full bg-red-200 py-4 px-5 rounded">
      <p className="text-red-700 text-center leading-relaxed">
        {typeof error === 'string' && error}.
      </p>
      {unverifiedUser && (
        <p className="text-red-700 text-center leading-relaxed">
          يمكنك تفعيل حسابك من خلال بريدك الالكتروني عبر{' '}
          <span
            role="button"
            className="font-semibold underline text-red-800 cursor-pointer hover:font-bold duration-300 transition"
            onClick={() => {
              dispatch(
                AuthApiService.resendToken({
                  email,
                  process: 'confirm-signup',
                }),
              )
                .unwrap()
                .then(() => router.push('/check-email?process=signup'));
            }}
          >
            النقر هنا
          </span>
        </p>
      )}
      {expiredToken && (
        <p className="text-red-700 text-center leading-relaxed">
          يمكنك إعادة إرسال Token من خلال بريدك الالكتروني عبر{' '}
          <Link
            href={PASSWORD_FORGOT}
            className="font-semibold underline text-red-800 cursor-pointer hover:font-bold duration-300 transition"
          >
            النقر هنا
          </Link>
        </p>
      )}
    </div>
  );
};

export default AuthError;
