'use client';

import {
  PasswordResetData,
  passwordResetSchema,
} from '@/features/auth/schemas/passwordResetSchema';
import { Form, Formik } from 'formik';
import InputField from '../../../components/ui/inputs/InputField';
import { MdOutlineLockOpen } from 'react-icons/md';
import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import { authError } from '@/store/slices/user.slice';
import AuthError from '../../../components/ui/errors/AuthError';
import SubmitionButton from '../../../components/ui/buttons/SubmitionButton';
import { useParams, useRouter } from 'next/navigation';
import { AuthApiService } from '@/features/auth/services/auth.api.service';
import { SUCCEEDED_PASSWORD_RESET } from '@/config/route';

const PasswordResetForm = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { passwordResetError } = useAppSelector(authError);
  const params = useParams();
  const token = params.resetToken as string;

  return (
    <Formik
      initialValues={{
        password: '',
        confirmPassword: '',
      }}
      validationSchema={passwordResetSchema}
      onSubmit={(data: PasswordResetData, { setSubmitting, resetForm }) => {
        dispatch(
          AuthApiService.passwordReset({
            body: { password: data.password },
            token,
          }),
        )
          .unwrap()
          .then(() => {
            resetForm();
            router.push(SUCCEEDED_PASSWORD_RESET);
          });
        setSubmitting(false);
      }}
    >
      <Form className="text-sm flex flex-col gap-3">
        <InputField
          id="password"
          label="كلمة المرور الجديدة"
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

        {typeof passwordResetError === 'string' && (
          <AuthError error={passwordResetError} />
        )}

        <SubmitionButton>تعيين كلمة المرور</SubmitionButton>
      </Form>
    </Formik>
  );
};

export default PasswordResetForm;
