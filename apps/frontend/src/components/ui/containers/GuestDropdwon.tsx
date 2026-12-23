'use client';

import { RefObject } from 'react';
import AuthButtons from '../buttons/AuthButtons';
import Surface from './Surface';
import ProfileBadgeDropdwon from '@/features/user/components/ProfileBadgeDropdwon';
import { useRouter } from 'next/navigation';
import ThemeToggle from '../buttons/ThemeToggle';
import Dropdown from '../drops/Dropdown';

const GuestDropdwon = ({
  dropdownRef,
  onClose,
}: {
  dropdownRef: RefObject<HTMLDivElement | null>;
  onClose: () => void;
}) => {
  const router = useRouter();

  return (
    <Dropdown width="w-60" ref={dropdownRef}>
      <button
        onClick={() => {
          router.push('/login');
          onClose();
        }}
        className="flex items-center justify-center w-full cursor-pointer hover:bg-surface-hover duration-300 transition-colors rounded-md py-2"
      >
        <ProfileBadgeDropdwon />
      </button>

      <hr className="border-color-6 my-3" />

      <ThemeToggle.Labeled2 />

      <hr className="border-color-6 my-3" />

      <AuthButtons onClose={onClose} isVertical />
    </Dropdown>
  );
};

export default GuestDropdwon;
