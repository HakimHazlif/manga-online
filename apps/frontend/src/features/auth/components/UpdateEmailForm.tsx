'use client';

import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import {
  EmailFormData,
  emailSchema,
} from '@/features/auth/schemas/emailSchema';
import { authError, user } from '@/store/slices/user.slice';
import { Form, Formik } from 'formik';
import InputField from '../../../components/ui/inputs/InputField';
import { FaRegUser } from 'react-icons/fa';
import SubmitionButton from '../../../components/ui/buttons/SubmitionButton';
import AuthError from '../../../components/ui/errors/AuthError';
import { CancelButton } from '../../../components/ui/buttons/CancelButton';
import { useRouter } from 'next/navigation';
import { MdOutlineLockOpen } from 'react-icons/md';
import { AuthApiService } from '@/features/auth/services/auth.api.service';

const UpdateEmailForm = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const userData = useAppSelector(user);
  const { emailFormError } = useAppSelector(authError);

  return (
    <Formik
      initialValues={{
        email: '',
        password: '',
      }}
      validationSchema={emailSchema}
      onSubmit={(user: EmailFormData, { setSubmitting, resetForm }) => {
        dispatch(AuthApiService.updateEmail(user))
          .unwrap()
          .then(() => {
            resetForm();
            router.push('/check-email?process=confirm-update-email');
          });

        setSubmitting(false);
      }}
    >
      {() => (
        <Form className="text-sm flex flex-col gap-3">
          <InputField
            id="email"
            label="البريد الالكتروني الجديد"
            Icon={FaRegUser}
            type="email"
            placeholder={userData.email}
          />
          <InputField
            id="password"
            label="كلمة المرور"
            Icon={MdOutlineLockOpen}
            type="password"
            placeholder="كلمة مرورك..."
            forPassword={true}
          />

          {typeof emailFormError === 'string' && (
            <AuthError error={emailFormError} />
          )}

          <div className="flex gap-3">
            <SubmitionButton>تغيير البريد الالكتروني</SubmitionButton>
            <CancelButton onClose={onClose} />
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default UpdateEmailForm;
