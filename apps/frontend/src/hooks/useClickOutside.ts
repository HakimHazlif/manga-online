import { useEffect } from 'react';

export function useClickOutside(
  refs: React.RefObject<HTMLElement | null>[],
  handler: () => void,
) {
  useEffect(() => {
    const listener = (e: MouseEvent) => {
      const target = e.target as Node;

      if (refs.every((ref) => ref?.current && !ref.current.contains(target)))
        handler();
    };

    document.addEventListener('mousedown', listener);

    return () => document.removeEventListener('mousedown', listener);
  }, [handler, refs]);
}
