import { useDropdown } from '@/hooks/useDropdown';
import GuestAvatarButton from '../images/GuestAvatarButton';
import GuestDropdwon from '../containers/GuestDropdwon';
import ThemeToggle from './ThemeToggle';

const GuestBadge = () => {
  const { isOpen, onClose, onToggle, dropdownRef, buttonRef } = useDropdown();

  return (
    <div className="relative">
      <GuestAvatarButton buttonRef={buttonRef} onClick={onToggle} />

      {isOpen && <GuestDropdwon dropdownRef={dropdownRef} onClose={onClose} />}
    </div>
  );
};

export default GuestBadge;
