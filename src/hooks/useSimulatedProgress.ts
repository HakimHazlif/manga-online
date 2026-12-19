import { useEffect, useState } from 'react';

const TICK_MS = 250;
/** It never reaches 100 by itself: only the end of the work does. */
const CEILING = 92;
const EASING = 0.1;

/**
 * A made-up progress (0 to 100) for work that reports none, such as a `fetch`
 * upload. While `active` it moves fast at first and then slows down towards
 * a ceiling; when `active` ends it goes back to 0.
 */
export const useSimulatedProgress = (active: boolean) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;

    const timer = setInterval(
      () => setValue((current) => current + (CEILING - current) * EASING),
      TICK_MS,
    );

    return () => {
      clearInterval(timer);
      setValue(0);
    };
  }, [active]);

  return active ? value : 0;
};
