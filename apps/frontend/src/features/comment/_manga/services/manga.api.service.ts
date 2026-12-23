import { CommentableTypes } from '@manga-online/contracts';
import { CommentApiService } from '../../services/comment.api.service';

export class MangaCommentApiService extends CommentApiService {
  constructor() {
    super(CommentableTypes.manga);
  }
}

export const mangaCommentApiService = new MangaCommentApiService();
