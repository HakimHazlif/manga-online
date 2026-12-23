'use client';

import '@/lib/prototypes';
import { useAppSelector } from '@/hooks/globalState.hook';
import Surface from '../containers/Surface';
import { user } from '@/store/slices/user.slice';
import { LuLibraryBig } from 'react-icons/lu';
import { MdOutlineDashboard, MdOutlineLocalLibrary } from 'react-icons/md';
import { IoSettingsOutline } from 'react-icons/io5';
import { RefObject } from 'react';
import LogoutButton from '../buttons/LogoutButton';
import { NavigationDropdownOption } from '@/types/general';
import NavListOfDropdown from '@/components/layout/header/NavListOfDropdown';
import ProfileBadgeDropdwon from '@/features/user/components/ProfileBadgeDropdwon';
import ThemeToggle from '../buttons/ThemeToggle';
import Dropdown from './Dropdown';
import { goToSettingsRoute } from '@/config/route';

const ProfileDropdown = ({
  dropdownRef,
  onClose,
}: {
  dropdownRef: RefObject<HTMLDivElement | null>;
  onClose: () => void;
}) => {
  const { username } = useAppSelector(user);

  const dropdownOptions: NavigationDropdownOption[] = [
    {
      id: 'dashboard',
      label: 'لوحة التحكم',
      link: '/dashboard',
      Icon: MdOutlineDashboard,
      iconSize: 18,
    },
    {
      id: 'p1',
      label: 'مكتبتي',
      link: '/my-library',
      Icon: LuLibraryBig,
      iconSize: 18,
    },
    {
      id: 'p2',
      label: 'قراءاتي',
      link: '/my-readings',
      Icon: MdOutlineLocalLibrary,
      iconSize: 18,
    },
    {
      id: 'p3',
      label: 'الإعدادات',
      link: goToSettingsRoute(username, 'profile'),
      Icon: IoSettingsOutline,
      iconSize: 18,
    },
  ];

  return (
    <Dropdown ref={dropdownRef}>
      <ProfileBadgeDropdwon />

      <hr className="border-color-6 my-3" />

      <NavListOfDropdown navigationList={dropdownOptions} onClose={onClose} />

      <hr className="border-color-6 my-3" />

      <ThemeToggle.Labeled2 />

      <hr className="border-color-6 my-3" />

      <LogoutButton />
    </Dropdown>
  );
};

export default ProfileDropdown;
