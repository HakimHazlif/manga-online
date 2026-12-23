'use client';

import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import { MemeberUser } from '@/features/user/types/user';
import Image from 'next/image';
import { useEffect, useState } from 'react';

const Avatar = ({
  user,
  size = 2,
  className = '',
}: {
  user: { avatar: string | null; username: string; providerId?: string | null };
  size?: number;
  className?: string;
}) => {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.providerId && user?.avatar) setAvatarUrl(`${user?.avatar}`);
    else setAvatarUrl(user?.avatar);
  }, [user?.avatar, user?.providerId]);

  return (
    <div className={`rounded-full overflow-hidden ${className}`}>
      {avatarUrl ? (
        <div
          className="relative"
          style={{
            width: `${size}rem`,
            height: `${size}rem`,
          }}
        >
          <Image
            src={avatarUrl}
            alt={user?.username}
            fill
            className="object-cover object-center"
          />
        </div>
      ) : (
        <div
          className="flex justify-center items-center bg-amber-500 duration-150 transition-all text-color-2 capitalize font-normal"
          style={{
            width: `${size}rem`,
            height: `${size}rem`,
            fontSize: `${size / 2}rem`,
          }}
        >
          {user?.username?.charAt(0)}
        </div>
      )}
    </div>
  );
};

const UserAvatar = ({ size = 2 }: { size?: number }) => {
  const { avatar, username, providerId } = useAppSelector(user);

  return <Avatar user={{ avatar, username, providerId }} size={size} />;
};

const MemberAvatar = ({
  user,
  size = 2,
  className = '',
}: {
  user: MemeberUser;
  size?: number;
  className?: string;
}) => {
  return <Avatar user={user} size={size} className={className} />;
};

UserAvatar.displayName = 'UserAvatar';
MemberAvatar.displayName = 'MemberAvatar';

Avatar.UserAvatar = UserAvatar;
Avatar.MemberAvatar = MemberAvatar;

export default Avatar;
