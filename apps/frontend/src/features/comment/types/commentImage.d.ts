import { CommentImage } from './comment';

export interface InsertCommentImage {
  images: File[];
}

export interface WriteCommentImage {
  images: CommentImage[];
}
