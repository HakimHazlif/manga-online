import type {
  Comment as CommentContract,
  CommentImage as CommentImageContract,
  CommentStatus,
  ReactionResponse as ReactionResponseContract,
  ReactionTypes,
} from '@manga-online/contracts';

export type Reactions = ReactionTypes;

export type ReactionType = {
  name: Reactions;
  arabicName: string;
  Icon: IconType;
  iconColor: string;
};

export type ReactionResponse = ReactionResponseContract<Date>;
export type CommentImage = CommentImageContract<Date>;
export type Comment = CommentContract<Date>;

export interface CreateCommentRequest {
  content: string;
  images: File[];
  status?: CommentStatus;
}

export interface CommentRequest {
  content: string;
  images?: (File | null | undefined)[];
}
