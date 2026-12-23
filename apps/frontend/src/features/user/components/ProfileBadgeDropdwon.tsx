'use client';

import FlexContainer from '@/components/ui/containers/FlexContainer';
import Heading from '@/components/ui/headings/Heading';
import Avatar from '@/components/ui/images/Avatar';
import GuestAvatar from '@/components/ui/images/GuestAvatar';
import { useAppSelector } from '@/hooks/globalState.hook';
import { isLoggedIn, user } from '@/store/slices/user.slice';

const ProfileBadgeDropdwon = () => {
  const existingUser = useAppSelector(isLoggedIn);
  const { username, email } = useAppSelector(user);

  return (
    <FlexContainer
      gap={existingUser ? 'gap-3' : 'gap-0'}
      direction={existingUser ? 'flex-row-reverse' : 'flex-col'}
      jusifyContent="justify-start"
      className={existingUser ? 'px-4' : 'px-0'}
    >
      {existingUser ? (
        <Avatar.UserAvatar size={3} />
      ) : (
        <GuestAvatar size={50} />
      )}
      <div className="text-end">
        <Heading.ThirdLevel
          color="text-color-1"
          fontSize="text-lg"
          fontWidth="font-bold"
        >
          {existingUser ? username : 'زائر'}
        </Heading.ThirdLevel>
        {existingUser && (
          <Heading.FourthLevel color="text-color-3" fontSize="text-base">
            {email}
          </Heading.FourthLevel>
        )}
      </div>
    </FlexContainer>
  );
};

export default ProfileBadgeDropdwon;
