import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import { authError } from '@/store/slices/user.slice';
import { Form, Formik } from 'formik';
import InputField from '../../../components/ui/inputs/InputField';
import SubmitionButton from '../../../components/ui/buttons/SubmitionButton';
import AuthError from '../../../components/ui/errors/AuthError';
import { CancelButton } from '../../../components/ui/buttons/CancelButton';
import {
  PasswordFormData,
  passwordsSchema,
} from '@/features/auth/schemas/passwordsSchema';
import { MdOutlineLockOpen } from 'react-icons/md';
import { AuthApiService } from '@/features/auth/services/auth.api.service';

const UpdatePasswordForm = ({ onClose }: { onClose: () => void }) => {
  const dispatch = useAppDispatch();
  const { passwordFormError } = useAppSelector(authError);

  return (
    <Formik
      initialValues={{
        currentPassword: '',
        newPassword: '',
      }}
      validationSchema={passwordsSchema}
      onSubmit={(user: PasswordFormData, { setSubmitting, resetForm }) => {
        dispatch(AuthApiService.updatePassword(user))
          .unwrap()
          .then(() => {
            resetForm();
            onClose();
          });

        setSubmitting(false);
      }}
    >
      <Form className="text-sm flex flex-col gap-3">
        <InputField
          id="currentPassword"
          label="كلمة المرور الحالية"
          Icon={MdOutlineLockOpen}
          type="password"
          placeholder="كلمة مرورك الحالية..."
          forPassword={true}
        />
        <InputField
          id="newPassword"
          label="كلمة المرور الجديدة"
          Icon={MdOutlineLockOpen}
          type="password"
          placeholder="كلمة مرورك الجديدة..."
          forPassword={true}
        />

        {typeof passwordFormError === 'string' && (
          <AuthError error={passwordFormError} />
        )}

        <div className="flex gap-3">
          <SubmitionButton>تغيير كلمة المرور</SubmitionButton>
          <CancelButton onClose={onClose} />
        </div>
      </Form>
    </Formik>
  );
};

export default UpdatePasswordForm;
