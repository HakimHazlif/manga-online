'use client';

import ProfileDropdown from '@/components/ui/drops/ProfileDropdown';
import Avatar from '@/components/ui/images/Avatar';
import { useDropdown } from '@/hooks/useDropdown';

const ProfileBadge = () => {
  const { isOpen, buttonRef, dropdownRef, onClose, onToggle } = useDropdown();

  return (
    <div className="relative ">
      <button
        className="flex flex-row-reverse items-center gap-2 group cursor-pointer mt-0.5"
        ref={buttonRef}
        onClick={onToggle}
      >
        <Avatar.UserAvatar />
      </button>
      {isOpen && (
        <ProfileDropdown dropdownRef={dropdownRef} onClose={onClose} />
      )}
    </div>
  );
};

export default ProfileBadge;
