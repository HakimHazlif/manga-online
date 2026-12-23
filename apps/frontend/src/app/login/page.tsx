import AuthInfo from '@/features/auth/components/AuthInfo';
import OAuth from '@/features/auth/_oauth/components/OAuth';
import AuthWrapper from '@/components/ui/containers/AuthWrapper';
import LoginForm from '@/features/auth/components/LoginForm';
import Link from 'next/link';
import { SIGNUP_ROUTE } from '@/config/route';

const LoginPage = () => {
  return (
    <AuthWrapper>
      <AuthInfo isLogin={true} />

      <LoginForm />

      <div className="text-center mt-5">
        <p>
          <span>أليس لديك حساب بعد؟</span>{' '}
          <Link
            href={SIGNUP_ROUTE}
            className="text-primary-500 font-medium cursor-pointer hover:text-primary-600"
          >
            أنشيء حسابا
          </Link>{' '}
          <span>الآن</span>
        </p>
      </div>

      <div className="relative my-10">
        <span className="absolute top-1/2 -translate-y-1/2 left-1/2 transform -translate-x-1/2 bg-surface-1 px-2 text-base text-color-4">
          أو
        </span>
        <hr className="border-color-4" />
      </div>

      <OAuth />
    </AuthWrapper>
  );
};

export default LoginPage;
