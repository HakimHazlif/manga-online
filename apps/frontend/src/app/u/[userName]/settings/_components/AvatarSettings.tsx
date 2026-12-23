'use client';

import Avatar from '@/components/ui/images/Avatar';
import Text from '@/components/ui/text/Text';
import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import { UserApiService } from '@/features/user/services/user.api.service';
import { authError, authStatus, isOAuth } from '@/store/slices/user.slice';
import { ChangeEvent, useState } from 'react';
import { MAX_AVATAR_SIZE } from '@/features/user/utils/avatarSize.constant';

const AvatarSettings = () => {
  const isOAuthState = useAppSelector(isOAuth);
  const dispatch = useAppDispatch();
  const status = useAppSelector(authStatus);
  const error = useAppSelector(authError);
  const [avatarError, setAvatarError] = useState<string>('');
  const maxSizeByMB = MAX_AVATAR_SIZE / (1024 * 1024);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target?.files?.[0];

    if (file) {
      if (file.size > MAX_AVATAR_SIZE) {
        setAvatarError(`يجب أن يكون حجم الملف أقل من ${maxSizeByMB}MB`);
        return;
      }

      const allowedTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
      ];
      if (!allowedTypes.includes(file.type)) {
        setAvatarError('نوع الملف غير مدعوم. استخدم JPG, PNG, أو WebP');
        return;
      }

      dispatch(UserApiService.updateAvatar(file))
        .unwrap()
        .then(() => {
          setAvatarError('');
        })
        .catch(() => {
          setAvatarError(error?.generalError || '');
        });
    }
  }

  return (
    <div className="mb-10 w-full flex items-center gap-4">
      <Avatar.UserAvatar size={4} />

      {isOAuthState ? (
        <div>
          <Text
            className="font-medium mb-1"
            color="text-color-1 "
            fontSize="text-base"
          >
            لا يمكنك تغيير الصورة لحسابات OAuth.
          </Text>
          <Text fontSize="text-sm">
            يتم إدارة هذه الإعدادات من خلال مزود الخدمة الخاص بك.
          </Text>
        </div>
      ) : (
        <div>
          {status === 'loading' ? (
            <p className="text-color-3 font-medium py-2 cursor-pointer text-lg mb-4">
              جاري رفع الصورة...
            </p>
          ) : (
            <>
              <label
                htmlFor="avatar"
                className="text-blue-500 font-medium py-2 cursor-pointer text-lg mb-4"
              >
                غير صورتك
              </label>
              <input
                id="avatar"
                name="avatar"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
                disabled={status === 'loading'}
              />
            </>
          )}
          {avatarError ? (
            <p className="text-sm text-red-500">{avatarError}</p>
          ) : (
            <p className="text-sm text-center text-color-4">
              ارفع صورة لا تزيد عن <span>{maxSizeByMB}MB</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default AvatarSettings;
