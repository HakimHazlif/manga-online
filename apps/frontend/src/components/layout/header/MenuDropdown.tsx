import { RefObject } from 'react';
import { navigations } from '@/constants/elements';
import NavListOfDropdown from './NavListOfDropdown';
import Dropdown from '@/components/ui/drops/Dropdown';

const MenuDropdown = ({
  dropdownRef,
  onClose,
}: {
  dropdownRef: RefObject<HTMLDivElement | null>;
  onClose: () => void;
}) => {
  return (
    <Dropdown position="top-full right-0" ref={dropdownRef}>
      <NavListOfDropdown navigationList={navigations} onClose={onClose} />
    </Dropdown>
  );
};

export default MenuDropdown;
