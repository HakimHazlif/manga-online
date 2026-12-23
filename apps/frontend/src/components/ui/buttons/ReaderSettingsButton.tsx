'use client';

import FlexContainer from '../containers/FlexContainer';
import ReaderSettingsMenu from '@/features/chapter/components/ReaderSettingsMenu';
import { IoSettingsOutline } from 'react-icons/io5';
import { useDropdown } from '@/hooks/useDropdown';

const ReaderSettingsButton = () => {
  const { isOpen, onToggle, buttonRef, dropdownRef } = useDropdown();

  return (
    <FlexContainer className="relative">
      <button
        className="cursor-pointer text-gray-300 hover:text-white duration-200 transition-colors"
        onClick={onToggle}
        ref={buttonRef}
      >
        <IoSettingsOutline size={28} />
      </button>

      {isOpen && <ReaderSettingsMenu dropdownRef={dropdownRef} />}
    </FlexContainer>
  );
};

export default ReaderSettingsButton;
