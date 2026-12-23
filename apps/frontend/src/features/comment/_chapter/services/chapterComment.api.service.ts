import { CommentableTypes } from '@manga-online/contracts';
import { CommentApiService } from '../../services/comment.api.service';

export class ChapterCommentApiService extends CommentApiService {
  constructor() {
    super(CommentableTypes.chapters);
  }
}

export const chapterCommentApiService = new ChapterCommentApiService();
