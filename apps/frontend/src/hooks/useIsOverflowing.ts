import { useEffect, useRef, useState } from 'react';

export const useIsOverflowing = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);

  const [isOverflowing, setIsOverflowing] = useState<boolean>(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const checkOverflow = () => {
      if (el) {
        setIsOverflowing(el.scrollHeight > el.clientHeight);
      }
    };

    const observer = new ResizeObserver(checkOverflow);
    observer.observe(el);
    window.addEventListener('resize', checkOverflow);

    // Initial check
    checkOverflow();

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', checkOverflow);
    };
  }, []);

  return [ref, isOverflowing] as const;
};
