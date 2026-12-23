export type NumberSuffixeObj = {
  coefficient: 1_000_000_000 | 1_000_000 | 1_000;
  letter: 'B' | 'M' | 'K';
};

export const numberSuffixes: Record<
  'billion' | 'million' | 'thousand',
  NumberSuffixeObj
> = {
  billion: {
    coefficient: 1_000_000_000,
    letter: 'B',
  },
  million: {
    coefficient: 1_000_000,
    letter: 'M',
  },
  thousand: {
    coefficient: 1_000,
    letter: 'K',
  },
};
