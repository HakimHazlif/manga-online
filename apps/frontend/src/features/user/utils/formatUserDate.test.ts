import { formatUserDate, INVALID_DATE_PLACEHOLDER } from './formatUserDate';

describe('formatUserDate', () => {
  test('formats a valid ISO date with the year and Latin digits', () => {
    // Midday UTC: the same calendar day in every time zone from UTC-11 to UTC+11.
    const text = formatUserDate('2026-03-15T12:00:00.000Z');

    expect(text).toMatch(/\b15\b/);
    expect(text).toMatch(/\b2026\b/);
    expect(text).not.toMatch(/[٠-٩]/);
  });

  test('gives different text for different days', () => {
    expect(formatUserDate('2026-03-15T12:00:00.000Z')).not.toBe(
      formatUserDate('2026-03-16T12:00:00.000Z'),
    );
  });

  test.each([
    ['an empty string', ''],
    ['null', null],
    ['undefined', undefined],
    ['text that is not a date', 'not-a-date'],
  ])('shows the placeholder for %s', (_label, value) => {
    expect(formatUserDate(value)).toBe(INVALID_DATE_PLACEHOLDER);
  });

  test('never shows "Invalid Date"', () => {
    expect(formatUserDate('garbage')).not.toMatch(/invalid/i);
  });
});
