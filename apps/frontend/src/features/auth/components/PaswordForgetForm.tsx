'use client';

import { MdAlternateEmail } from 'react-icons/md';
import InputField from '../../../components/ui/inputs/InputField';
import { Form, Formik, FormikProps } from 'formik';
import SubmitionButton from '../../../components/ui/buttons/SubmitionButton';
import {
  emailOrUsernameSchema,
  PasswordForgetData,
} from '@/features/auth/schemas/emailOrUsernameSchema.';
import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import AuthError from '../../../components/ui/errors/AuthError';
import { authError } from '@/store/slices/user.slice';
import { useRouter } from 'next/navigation';
import { AuthApiService } from '@/features/auth/services/auth.api.service';
import { CheckEmailProcesses } from '@/features/auth/enums/checkEmailProcesses';
import { goToCheckEmailRoute } from '@/config/route';

const PasswordForgetForm = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { passwordForgetError } = useAppSelector(authError);

  return (
    <Formik
      initialValues={{
        email: '',
      }}
      validationSchema={emailOrUsernameSchema}
      onSubmit={(user: PasswordForgetData, { setSubmitting, resetForm }) => {
        dispatch(AuthApiService.passwordForget(user))
          .unwrap()
          .then(() => {
            resetForm();
            router.push(
              goToCheckEmailRoute(CheckEmailProcesses.PASSWORD_RESET),
            );
          });
        setSubmitting(false);
      }}
    >
      {({ values }: FormikProps<PasswordForgetData>) => (
        <Form className="text-sm flex flex-col gap-3">
          <InputField
            id="email"
            label="البريد الالكتروني أو اسم المستخدم"
            Icon={MdAlternateEmail}
            type="text"
            placeholder="بريدك الالكتروني أو اسمك..."
          />

          {typeof passwordForgetError === 'string' && (
            <AuthError error={passwordForgetError} email={values.email} />
          )}

          <SubmitionButton>إرسال رابط إعادة التعيين</SubmitionButton>
        </Form>
      )}
    </Formik>
  );
};

export default PasswordForgetForm;
