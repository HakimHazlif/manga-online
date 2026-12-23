import {
  UpdateUsernameFormData,
  updateUsernameSchema,
} from '@/features/auth/schemas/updateUsername.schema';
import { Form, Formik } from 'formik';
import InputField from '../../../components/ui/inputs/InputField';
import { FaRegUser } from 'react-icons/fa';
import { MdOutlineLockOpen } from 'react-icons/md';
import SubmitionButton from '../../../components/ui/buttons/SubmitionButton';
import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import { authError, user } from '@/store/slices/user.slice';
import AuthError from '../../../components/ui/errors/AuthError';
import { CancelButton } from '../../../components/ui/buttons/CancelButton';
import { AuthApiService } from '@/features/auth/services/auth.api.service';
import { MAX_USERNAME_LENGTH } from '@/features/user/utils/fieldLengths.constant';

const UpdateUsernameForm = ({ onClose }: { onClose: () => void }) => {
  const dispatch = useAppDispatch();
  const { usernameError } = useAppSelector(authError);
  const userData = useAppSelector(user);

  return (
    <Formik
      initialValues={{
        username: userData.username,
        currentPassword: '',
      }}
      validationSchema={updateUsernameSchema}
      onSubmit={(
        user: UpdateUsernameFormData,
        { setSubmitting, resetForm },
      ) => {
        dispatch(AuthApiService.updateUsername(user))
          .unwrap()
          .then(() => {
            resetForm();
            onClose();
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
            placeholder={userData.username}
            maxLength={MAX_USERNAME_LENGTH}
          />
          <InputField
            id="currentPassword"
            label="كلمة المرور"
            Icon={MdOutlineLockOpen}
            type="password"
            placeholder="كلمة مرورك..."
            forPassword={true}
          />

          {typeof usernameError === 'string' && (
            <AuthError error={usernameError} />
          )}

          <div className="flex gap-3">
            <SubmitionButton>تغيير اسم المستخدم</SubmitionButton>
            <CancelButton onClose={onClose} />
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default UpdateUsernameForm;
