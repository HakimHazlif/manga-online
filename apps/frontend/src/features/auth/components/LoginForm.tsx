'use client';

import InputField from '../../../components/ui/inputs/InputField';
import { MdAlternateEmail, MdOutlineLockOpen } from 'react-icons/md';
import SubmitionButton from '../../../components/ui/buttons/SubmitionButton';
import AuthError from '../../../components/ui/errors/AuthError';
import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import {
  LoginFormData,
  loginSchema,
} from '@/features/auth/schemas/login.schema';
import { authError } from '@/store/slices/user.slice';
import { Formik, Form, FormikProps } from 'formik';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthApiService } from '@/features/auth/services/auth.api.service';
import { PASSWORD_FORGOT } from '@/config/route';

const LoginForm = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loginError } = useAppSelector(authError);

  return (
    <Formik
      initialValues={{
        email: '',
        password: '',
      }}
      validationSchema={loginSchema}
      onSubmit={(user: LoginFormData, { setSubmitting, resetForm }) => {
        dispatch(AuthApiService.login(user))
          .unwrap()
          .then(() => {
            resetForm();
            router.push('/');
          });
        setSubmitting(false);
      }}
    >
      {({ values }: FormikProps<LoginFormData>) => {
        return (
          <Form className="text-sm flex flex-col gap-3">
            <InputField
              id="email"
              label="البريد الالكتروني أو اسم المستخدم"
              Icon={MdAlternateEmail}
              type="text"
              placeholder="بريدك الالكتروني أو اسمك..."
            />
            <InputField
              id="password"
              label="كلمة المرور"
              Icon={MdOutlineLockOpen}
              type="password"
              placeholder="كلمة مرورك..."
              forPassword={true}
            />

            {typeof loginError === 'string' && (
              <AuthError error={loginError} email={values.email} />
            )}

            <div className="flex justify-center mb-4">
              <Link
                href={PASSWORD_FORGOT}
                className="text-primary-500 font-medium hover:text-primary-600 text-center -mb-4"
              >
                نسيت كلمة السر؟
              </Link>
            </div>

            <SubmitionButton>تسجيل الدخول</SubmitionButton>
          </Form>
        );
      }}
    </Formik>
  );
};

export default LoginForm;
