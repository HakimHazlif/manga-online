'use client';

import SingleUserInfo from '@/features/user/components/SingleUserInfo';
import Backdrop from '@/components/ui/containers/Backdrop';
import Popup from '@/components/ui/containers/Popup';
import UpdateEmailForm from '@/features/auth/components/UpdateEmailForm';
import UpdatePasswordForm from '@/features/auth/components/UpdatePasswordForm';
import Heading from '@/components/ui/headings/Heading';
import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import { useState } from 'react';

const AccountSettings = () => {
  const userData = useAppSelector(user);
  const [openUpdateEmailForm, setOpenUpdateEmailForm] =
    useState<boolean>(false);
  const [openUpdatePasswordFrom, setOpenUpdatePasswordFrom] =
    useState<boolean>(false);

  function handleCloseEmailForm() {
    setOpenUpdateEmailForm(false);
  }

  function handleClosePasswordForm() {
    setOpenUpdatePasswordFrom(false);
  }

  return (
    <section>
      <Heading.SecondLevel fontSize="text-xl" className="mb-4 m-0">
        تحديث الحساب
      </Heading.SecondLevel>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <SingleUserInfo label="البريد الالكتروني" info={userData.email} />
          <button
            className="border border-color-4 rounded-md px-5 py-2 hover:bg-surface-hover transition-colors duration-300 cursor-pointer"
            onClick={() => setOpenUpdateEmailForm((prev) => !prev)}
          >
            تغيير البريد الالكتروني
          </button>

          {openUpdateEmailForm && (
            <Backdrop onClose={handleCloseEmailForm}>
              <Popup>
                <UpdateEmailForm onClose={handleCloseEmailForm} />
              </Popup>
            </Backdrop>
          )}
        </div>

        <div className="flex items-center justify-between">
          <SingleUserInfo label="كلمة المرور" info="غير كلمة مرورك" />
          <button
            className="border border-color-4 rounded-md px-5 py-2 hover:bg-surface-hover transition-colors duration-300 cursor-pointer"
            onClick={() => setOpenUpdatePasswordFrom((prev) => !prev)}
          >
            تغيير كلمة المرور
          </button>

          {openUpdatePasswordFrom && (
            <Backdrop onClose={handleClosePasswordForm}>
              <Popup>
                <UpdatePasswordForm onClose={handleClosePasswordForm} />
              </Popup>
            </Backdrop>
          )}
        </div>
        <div></div>
      </div>
    </section>
  );
};

export default AccountSettings;
