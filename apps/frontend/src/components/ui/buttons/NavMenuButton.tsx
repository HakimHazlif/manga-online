'use client';

import MenuDropdown from '@/components/layout/header/MenuDropdown';
import { useDropdown } from '@/hooks/useDropdown';
import { LuMenu } from 'react-icons/lu';
import HeaderIconButton from './HeaderIconButton';

const NavMenuButton = () => {
  const { isOpen, buttonRef, dropdownRef, onClose, onToggle } = useDropdown();

  return (
    <div className="relative">
      <HeaderIconButton onClick={onToggle} ref={buttonRef}>
        <LuMenu size={24} />
      </HeaderIconButton>

      {isOpen && <MenuDropdown dropdownRef={dropdownRef} onClose={onClose} />}
    </div>
  );
};

export default NavMenuButton;
