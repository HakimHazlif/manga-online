'use client';

import Backdrop from '@/components/ui/containers/Backdrop';
import Popup from '@/components/ui/containers/Popup';
import UpdateUsernameForm from '@/features/auth/components/UpdateUsernameForm';
import Text from '@/components/ui/text/Text';
import { useAppSelector } from '@/hooks/globalState.hook';
import { isOAuth, user } from '@/store/slices/user.slice';
import { useState } from 'react';

const UsernameSettings = () => {
  const isOAuthState = useAppSelector(isOAuth);
  const userData = useAppSelector(user);
  const [isOpenForm, setIsOpenForm] = useState<boolean>();

  function handleCloseForm() {
    setIsOpenForm(false);
  }

  return (
    <div className="mb-10">
      <div className="mb-2">
        <label
          htmlFor="username"
          className="block text-sm font-medium text-color-2 mb-2"
        >
          اسم المستخدم الحالي
        </label>
        <input
          id="username"
          name="username"
          type="text"
          placeholder={userData.username}
          className="block w-full outline-0 rounded-md shadow-sm py-2 px-3 border border-color-5"
          disabled
        />
      </div>
      {isOAuthState ? (
        <Text fontSize="text-sm">
          لا يمكنك تغيير اسم المستخدم لحسابات OAuth.
        </Text>
      ) : (
        <Text fontSize="text-sm">
          سيتطلب تغيير اسم المستخدم تقديم كلمة المرور.{' '}
          <span
            className="text-blue-500 cursor-pointer"
            onClick={() => setIsOpenForm(!isOpenForm)}
            role="button"
          >
            غير اسمك
          </span>
        </Text>
      )}

      {isOpenForm && (
        <Backdrop onClose={handleCloseForm}>
          <Popup>
            <UpdateUsernameForm onClose={handleCloseForm} />
          </Popup>
        </Backdrop>
      )}
    </div>
  );
};

export default UsernameSettings;
