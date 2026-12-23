import { ReactNode } from 'react';
import { CancelButton } from './CancelButton';

const PopupButtons = ({
  children,
  disabled,
  onClick,
  onClose,
}: {
  children: ReactNode;
  disabled: boolean;
  onClick: () => void;
  onClose: () => void;
}) => {
  return (
    <div className="flex sm:gap-3 gap-1.5 w-full">
      <button
        className="bg-primary-500 hover:bg-primary-400 transition duration-200 text-white font-semibold sm:text-lg text-base py-2 sm:px-5 px-2 w-full rounded-md flex items-center justify-center cursor-pointer"
        disabled={disabled}
        onClick={onClick}
      >
        {children}
      </button>
      <CancelButton onClose={onClose} />
    </div>
  );
};

export default PopupButtons;
