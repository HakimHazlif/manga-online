import { useEffect, useState } from 'react';

export function useResizeStars(sizes: [number, number, number]) {
  const [starSize, setStarSize] = useState<number>(sizes[0]);

  useEffect(() => {
    function resizeStars() {
      const width = window.innerWidth;

      if (!width) return;

      if (width > 768) setStarSize(sizes[0]);
      else if (width <= 768 && width > 640) setStarSize(sizes[1]);
      else setStarSize(sizes[2]);
    }

    resizeStars();

    window.addEventListener('resize', resizeStars);

    return () => window.removeEventListener('resize', resizeStars);
  }, [sizes]);

  return starSize;
}
