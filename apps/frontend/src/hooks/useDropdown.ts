import { RefObject, useRef, useState } from 'react';
import { useClickOutside } from './useClickOutside';

export function useDropdown<T extends HTMLElement = HTMLDivElement>(): {
  isOpen: boolean;
  onClose: () => void;
  onToggle: () => void;
  dropdownRef: RefObject<T | null>;
  buttonRef: RefObject<HTMLButtonElement | null>;
} {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const dropdownRef = useRef<T>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  function onClose() {
    setIsOpen(false);
  }

  function onToggle() {
    setIsOpen((prev) => !prev);
  }

  useClickOutside([dropdownRef, buttonRef], onClose);

  return { isOpen, onClose, onToggle, dropdownRef, buttonRef };
}
