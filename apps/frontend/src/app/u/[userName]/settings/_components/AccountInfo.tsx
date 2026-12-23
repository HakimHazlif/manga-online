'use client';

import Heading from '@/components/ui/headings/Heading';
import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import SingleUserInfo from '../../../../../features/user/components/SingleUserInfo';

const AccountInfo = () => {
  const userData = useAppSelector(user);

  return (
    <section className="mb-10">
      <Heading.SecondLevel fontSize="text-xl" className="mb-4 m-0">
        معلومات الحساب
      </Heading.SecondLevel>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SingleUserInfo label="اسم المستخدم" info={userData.username} />
        <SingleUserInfo label="البريد الالكتروني" info={userData.email} />
        <SingleUserInfo
          label="تاريخ الإنشاء"
          info={new Date(userData.createdAt).toLocaleDateString()}
        />
        <SingleUserInfo
          label="آخر تحديث"
          info={new Date(userData.updatedAt).toLocaleDateString()}
        />
      </div>
    </section>
  );
};

export default AccountInfo;
