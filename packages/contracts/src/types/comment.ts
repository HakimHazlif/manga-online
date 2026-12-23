import type {
  CommentSource,
  CommentStatus,
  ReactionTypes
} from '../enums/comment'
import type { IsoDateString } from './common'
import type { MemberUser } from './user'

export interface ReactionResponse<TDate = IsoDateString> {
  id: string
  reactionType: ReactionTypes
  userId: string
  commentId: string
  createdAt?: TDate
  updatedAt?: TDate
}

export interface CommentImage<TDate = IsoDateString> {
  id: string
  commentId: string
  imageUrl: string
  createdAt?: TDate
  updatedAt?: TDate
}

export interface Comment<TDate = IsoDateString> {
  id: string
  content: string
  parentId: string
  referenceId: string
  status: CommentStatus
  userId: string
  user: MemberUser
  parent: Comment<TDate>
  repliesCount: number
  images: CommentImage<TDate>[]
  reactions: ReactionResponse<TDate>[]
  createdAt: TDate
  updatedAt: TDate
}

export interface UpdateCommentBody {
  content?: string
  status?: CommentStatus
}

export interface RecentComment<TDate = IsoDateString> {
  id: string
  content: string
  status: CommentStatus
  userId: string
  parentId: string | null
  referenceId: string | null
  createdAt: TDate
  updatedAt: TDate
  source: CommentSource
  user: {
    id: string
    username: string
    email: string | null
    avatar: string | null
  }
  images: {
    id: string
    createdAt: TDate
    updatedAt: TDate
    imageUrl: string
  }[]
}
