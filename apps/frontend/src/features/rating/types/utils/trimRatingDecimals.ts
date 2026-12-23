export function trimRatingDecimals(ratingScore: number): number {
  return ratingScore % 1 === 0 ? ratingScore : Number(ratingScore?.toFixed(2));
}
