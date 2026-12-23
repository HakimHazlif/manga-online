'use client';

import { useEffect, useState } from 'react';

/** Counts down from `seconds` to 0, one step per second, from the first render. */
export const useCountdown = (seconds: number): number => {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    if (remaining <= 0) return;

    const timer = setTimeout(() => setRemaining(remaining - 1), 1000);

    return () => clearTimeout(timer);
  }, [remaining]);

  return remaining;
};
