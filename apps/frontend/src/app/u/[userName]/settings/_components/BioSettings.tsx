'use client';

import SubmitionButton from '@/components/ui/buttons/SubmitionButton';
import TextArea from '@/components/ui/inputs/TextArea';
import { MAX_BIO_LENGTH } from '@/constants/lengths';
import { BioFormData, bioSchema } from '@/features/user/schemas/bioSchema';
import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import { Form, Formik } from 'formik';
import { UserApiService } from '@/features/user/services/user.api.service';

const BioSettings = () => {
  const dispatch = useAppDispatch();
  const userData = useAppSelector(user);

  return (
    <div>
      <Formik
        initialValues={{
          bio: userData.bio || '',
        }}
        validationSchema={bioSchema}
        onSubmit={(user: BioFormData, { setSubmitting }) => {
          dispatch(UserApiService.updateUserData(user));

          setSubmitting(false);
        }}
      >
        <Form className="text-sm flex flex-col gap-3">
          <TextArea
            id="bio"
            label="نبذة عني"
            placeholder="اكتب نبذة عنك، تفضيلاتك، هواياتك..."
            maxLength={MAX_BIO_LENGTH}
          />

          <SubmitionButton>تغيير النبذة</SubmitionButton>
        </Form>
      </Formik>
    </div>
  );
};

export default BioSettings;
