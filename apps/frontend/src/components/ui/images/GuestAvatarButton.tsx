import { FaRegUser } from 'react-icons/fa';
import HeaderIconButton from '../buttons/HeaderIconButton';
import { RefObject } from 'react';

const GuestAvatarButton = ({
  buttonRef,
  onClick,
}: {
  buttonRef: RefObject<HTMLButtonElement | null>;
  onClick: () => void;
}) => {
  return (
    <HeaderIconButton ref={buttonRef} onClick={onClick}>
      <FaRegUser size={21} />
    </HeaderIconButton>
  );
};

export default GuestAvatarButton;
