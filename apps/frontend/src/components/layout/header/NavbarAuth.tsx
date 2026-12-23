'use client';

import { useAppSelector } from '@/hooks/globalState.hook';
import { isLoggedIn } from '@/store/slices/user.slice';
import ProfileBadge from '@/features/user/components/ProfileBadge';
import NotificationButton from '@/components/ui/buttons/NotificationButton';
import GuestBadge from '@/components/ui/buttons/GuestBadge';

const NavbarAuth = () => {
  const isUserLoggedIn: boolean = useAppSelector(isLoggedIn);

  return (
    <div className="flex md:gap-3 sm:gap-1 gap-0">
      {isUserLoggedIn && <NotificationButton />}

      {isUserLoggedIn ? <ProfileBadge /> : <GuestBadge />}
    </div>
  );
};

export default NavbarAuth;
