import { CommentableTypes, CommentStatus } from '@manga-online/contracts';
import { MemeberUser } from '../../user/types/user';

export type Reactions = 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry';

export type ReactionType = {
  name: Reactions;
  arabicName: string;
  Icon: IconType;
  iconColor: string;
};

export interface ReactionResponse {
  id: string;
  reactionType: Reactions;
  userId: string;
  commentId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CommentImage {
  id: string;
  commentId: string;
  imageUrl: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Comment {
  id: string;
  content: string;
  parentId: string;
  referenceId: string;
  status: CommentStatus;
  userId: string;
  user: MemeberUser;
  parent: Comment;
  repliesCount: number;
  images: CommentImage[];
  reactions: ReactionResponse[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCommentRequest {
  content: string;
  images: File[];
  status?: CommentStatus;
}

export interface UpdateCommentBody {
  content?: string;
  status?: CommentStatus;
}

export interface CommentRequest {
  content: string;
  images?: (File | null | undefined)[];
}
