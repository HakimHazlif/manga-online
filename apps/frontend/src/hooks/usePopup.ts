import { useState } from 'react';
import { useAppSelector } from './globalState.hook';
import { isLoggedIn } from '@/store/slices/user.slice';
import toast from 'react-hot-toast';
import { FORRBIDEN_MSG } from '@/lib/error/errorMsg';

export function usePopup({
  checkIsLoggedUser = false,
}: {
  checkIsLoggedUser?: boolean;
} = {}): {
  isOpen: boolean;
  onClose: () => void;
  onToggle: () => void;
} {
  const isLoggedUser = useAppSelector(isLoggedIn);

  const [isOpen, setIsOpen] = useState<boolean>(false);

  function onClose() {
    setIsOpen(false);
  }

  function onToggle() {
    if (checkIsLoggedUser && !isLoggedUser) {
      toast.error(FORRBIDEN_MSG);
    }

    setIsOpen((prev) => !prev);
  }

  return { isOpen, onClose, onToggle };
}
