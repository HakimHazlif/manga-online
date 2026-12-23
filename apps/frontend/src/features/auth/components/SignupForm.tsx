'use client';

import { FaRegUser } from 'react-icons/fa';
import InputField from '../../../components/ui/inputs/InputField';
import { MdAlternateEmail, MdOutlineLockOpen } from 'react-icons/md';
import SubmitionButton from '../../../components/ui/buttons/SubmitionButton';
import AuthError from '../../../components/ui/errors/AuthError';
import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import {
  signupSchema,
  SignupFormData,
} from '@/app/signup/_schema/signup.schema';
import { authError } from '@/store/slices/user.slice';
import { useRouter } from 'next/navigation';
import { Form, Formik } from 'formik';
import { AuthApiService } from '@/features/auth/services/auth.api.service';
import { MAX_USERNAME_LENGTH } from '@/features/user/utils/fieldLengths.constant';

const SignupForm = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { signupError } = useAppSelector(authError);

  return (
    <Formik
      initialValues={{
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
      }}
      validationSchema={signupSchema}
      onSubmit={async (user: SignupFormData, { setSubmitting, resetForm }) => {
        dispatch(AuthApiService.signup(user))
          .unwrap()
          .then(() => {
            resetForm();
            router.push('/check-email?process=confirm-signup');
          });

        setSubmitting(false);
      }}
    >
      {() => (
        <Form className="text-sm flex flex-col gap-3">
          <InputField
            id="username"
            label="اسم المستخدم"
            Icon={FaRegUser}
            type="text"
            placeholder="اسم المستخدم الخاص بك..."
            maxLength={MAX_USERNAME_LENGTH}
          />
          <InputField
            id="email"
            label="البريد الالكتروني"
            Icon={MdAlternateEmail}
            type="email"
            placeholder="بريدك الالكتروني..."
          />
          <InputField
            id="password"
            label="كلمة المرور"
            Icon={MdOutlineLockOpen}
            type="password"
            placeholder="كلمة مرورك..."
            forPassword={true}
          />

          <InputField
            id="confirmPassword"
            label="تأكيد كلمة المرور"
            Icon={MdOutlineLockOpen}
            type="password"
            placeholder="أكد كلمة مرورك...."
            forPassword={true}
          />

          {typeof signupError === 'string' && <AuthError error={signupError} />}

          <SubmitionButton>أنشيء حسابا</SubmitionButton>
        </Form>
      )}
    </Formik>
  );
};

export default SignupForm;
