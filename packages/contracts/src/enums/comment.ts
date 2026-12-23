export const CommentStatus = {
  active: 'active',
  deleted: 'deleted',
  hidden: 'hidden'
} as const
export type CommentStatus = (typeof CommentStatus)[keyof typeof CommentStatus]

export const CommentableTypes = {
  manga: 'manga',
  chapters: 'chapters',
  posts: 'posts',
  replies: 'replies'
} as const
export type CommentableTypes =
  (typeof CommentableTypes)[keyof typeof CommentableTypes]

export const CommentSource = {
  MANGA: 'manga',
  CHAPTER: 'chapter',
  POST: 'post'
} as const
export type CommentSource = (typeof CommentSource)[keyof typeof CommentSource]

export const ReactionTypes = {
  like: 'like',
  love: 'love',
  haha: 'haha',
  wow: 'wow',
  sad: 'sad',
  angry: 'angry'
} as const
export type ReactionTypes = (typeof ReactionTypes)[keyof typeof ReactionTypes]
