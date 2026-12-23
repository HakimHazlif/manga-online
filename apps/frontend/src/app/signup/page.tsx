import AuthInfo from '@/features/auth/components/AuthInfo';
import AuthWrapper from '@/components/ui/containers/AuthWrapper';
import SignupForm from '@/features/auth/components/SignupForm';
import Link from 'next/link';
import { LOGIN_ROUTE } from '@/config/route';

const SignPage = () => {
  return (
    <AuthWrapper>
      <AuthInfo isLogin={false} />

      <SignupForm />

      <div className="text-center mt-5">
        <p>
          <span>هل لديك حساب بالفعل؟</span>{' '}
          <Link
            href={LOGIN_ROUTE}
            className="text-primary-500 font-medium cursor-pointer hover:text-primary-600"
          >
            سجل الدخول
          </Link>{' '}
          <span>الآن</span>
        </p>
      </div>
    </AuthWrapper>
  );
};

export default SignPage;
