export const LOCALE = 'ar-u-nu-latn';

export const formatFullNumber = (value: number) =>
  new Intl.NumberFormat(LOCALE).format(value);
