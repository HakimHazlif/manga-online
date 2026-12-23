import { formatMangaStat } from './formatMangaStat';

describe('formatMangaStat', () => {
  it.each([
    [0, '0'],
    [999, '999'],
  ])('shows %i as it is', (value, expected) => {
    expect(formatMangaStat(value)).toBe(expected);
  });

  it.each([
    [1_000, '1K'],
    [1_500, '1.5K'],
    [1_000_000, '1M'],
    [2_340_000, '2.3M'],
    [1_000_000_000, '1B'],
    [7_250_000_000, '7.3B'],
  ])('abbreviates %i as %s', (value, expected) => {
    expect(formatMangaStat(value)).toBe(expected);
  });

  it('drops the decimal part of whole numbers', () => {
    expect(formatMangaStat(12_000)).toBe('12K');
  });
});
