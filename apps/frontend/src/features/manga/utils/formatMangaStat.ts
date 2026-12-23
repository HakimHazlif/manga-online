import { NumberSuffixeObj, numberSuffixes } from '@/constants/numricObjects';

export function formatMangaStat(n: number): string {
  const { billion, million, thousand } = numberSuffixes;

  if (n >= billion.coefficient) return getStringFormat(billion);
  if (n >= million.coefficient) return getStringFormat(million);
  if (n >= thousand.coefficient) return getStringFormat(thousand);

  return String(n);

  function getStringFormat(coeObj: NumberSuffixeObj) {
    const val = n / coeObj.coefficient;
    return val % 1 === 0
      ? `${val}${coeObj.letter}`
      : `${val.toFixed(1)}${coeObj.letter}`;
  }
}
