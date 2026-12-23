export const BookmarkStatus = {
  Reading: 'Reading',
  Completed: 'Completed',
  OnHold: 'OnHold',
  Planned: 'Planned'
} as const
export type BookmarkStatus =
  (typeof BookmarkStatus)[keyof typeof BookmarkStatus]
