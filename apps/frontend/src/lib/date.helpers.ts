import { LOCALE } from './number.helpers';

export function getDateDiffInSeconds(date: Date | string): number {
  const now = new Date();
  const past = new Date(date);
  return Math.floor((now.getTime() - past.getTime()) / 1000);
}

export function getDateAgoFormat(date: Date | string): string {
  const diff = getDateDiffInSeconds(date);

  if (diff < 60)
    return getMorphologyExpression(diff, 'ثانية', 'ثانيتين', 'ثوان');
  if (diff < 3600)
    return getMorphologyExpression(
      Math.floor(diff / 60),
      'دقيقة',
      'دقيقتين',
      'دقائق',
    );
  if (diff < 86400)
    return getMorphologyExpression(
      Math.floor(diff / 3600),
      'ساعة',
      'ساعتين',
      'ساعات',
    );
  if (diff < 604800)
    return getMorphologyExpression(
      Math.floor(diff / 86400),
      'يوم',
      'يومين',
      'أيام',
    );
  if (diff < 2629800)
    return getMorphologyExpression(
      Math.floor(diff / 604800),
      'أسبوع',
      'أسبوعين',
      'أسابيع',
    );
  if (diff < 31557600)
    return getMorphologyExpression(
      Math.floor(diff / 2629800),
      'شهر',
      'شهرين',
      'أشهر',
    );
  return getMorphologyExpression(
    Math.floor(diff / 31557600),
    'سنة',
    'سنتين',
    'سنوات',
  );
}

export function isNewItemExpired(date: Date | string): boolean {
  const diff = getDateDiffInSeconds(date);

  // the item get expired after a week
  if (diff < 2629800) return true;
  return false;
}

export function getMorphologyExpression(
  itemsCount: number,
  singleExpression: string,
  doubleExpression: string,
  severalExpression: string,
): string {
  const daySyntaxt =
    itemsCount <= 10 && itemsCount !== 1
      ? itemsCount === 2
        ? doubleExpression
        : severalExpression
      : singleExpression;

  return `${itemsCount === 2 ? '' : itemsCount} ${daySyntaxt}`;
}

export function getMorphologDate(
  dateCount: number,
  singleExpression: string,
  doubleExpression: string,
  severalExpression: string,
): string {
  return `منذ ${getMorphologyExpression(dateCount, singleExpression, doubleExpression, severalExpression)}`;
}

export const formatToday = () =>
  new Intl.DateTimeFormat(LOCALE, { dateStyle: 'full' }).format(new Date());

/** Expects a month in the YYYY-MM format. */
export const formatMonth = (month: string) =>
  new Intl.DateTimeFormat(LOCALE, { month: 'short', timeZone: 'UTC' }).format(
    new Date(`${month}-01T00:00:00Z`),
  );
