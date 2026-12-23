import { MANGA_ROUTE } from '@/features/manga/apis/manga.apis';
import { setCommentRoute } from '../api/comment.api';
import { CHAPTER_ROUTE } from '@/features/chapter/apis/chapter.api';
import { POST_ROUTE } from '@/features/post/apis/post.api';
import { Responser } from '@/lib/api/fetcher';
import { CreateCommentArgs, CreateCommentBody } from '../types/createComment';
import { Comment } from '../types/comment';
import { WriteCommentArgs } from '../types/WriteCommentArgs';
import { InsertCommentImage, WriteCommentImage } from '../types/commentImage';
import { PaginationMetadata } from '@manga-online/contracts';
import { CommentApis } from '../types/comment.api';
import { CommentableTypes, UpdateCommentBody } from '@manga-online/contracts';

export abstract class CommentApiService {
  private COMMENT_API: CommentApis;

  constructor(route: CommentableTypes) {
    switch (route) {
      case CommentableTypes.manga:
        this.COMMENT_API = setCommentRoute(MANGA_ROUTE);
        break;
      case CommentableTypes.chapters:
        this.COMMENT_API = setCommentRoute(CHAPTER_ROUTE);
        break;
      case CommentableTypes.posts:
        this.COMMENT_API = setCommentRoute(POST_ROUTE);
        break;
      default:
        throw new Error(
          'يجب أن يكون التوجيه نحو المانجا، الفصول، أو المنشورات',
        );
    }
  }

  async getOne(args: WriteCommentArgs): Promise<Comment> {
    const fetcher = new Responser();
    return await fetcher.fetchOne<Comment>(this.COMMENT_API.getOne.url(args), {
      options: this.COMMENT_API.getOne.options,
    });
  }

  async getAll(getArgs: {
    referenceId: string;
    commentId?: string | null;
    page: number;
  }): Promise<{ data: Comment[]; pagination: PaginationMetadata }> {
    const fetcher = new Responser();
    return await fetcher.fetchMany<Comment>(
      this.COMMENT_API.getAll.url(getArgs),
      {
        options: this.COMMENT_API.getAll.options,
      },
    );
  }

  async create({
    content,
    images,
    referenceId,
    parentId = null,
  }: CreateCommentBody & CreateCommentArgs): Promise<Comment> {
    const fetcher = new Responser();
    return await fetcher.fetchOne(
      this.COMMENT_API.create.url({ referenceId, parentId: parentId || '' }),
      {
        options: this.COMMENT_API.create.options({ content, images }),
      },
    );
  }

  async update({
    referenceId,
    commentId,
    content,
    status,
  }: WriteCommentArgs & UpdateCommentBody): Promise<Comment> {
    const fetcher = new Responser();
    return await fetcher.fetchOne(
      this.COMMENT_API.update.url({ referenceId, commentId }),
      {
        options: this.COMMENT_API.update.options({ content, status }),
      },
    );
  }

  // Explaining: parentId is unused here, but it is included only for invalidate cache list that deleted target belong to via query.onSuccess
  async delete({
    referenceId,
    commentId,
    parentId,
  }: WriteCommentArgs): Promise<object> {
    const fetcher = new Responser();
    return await fetcher.fetchOne(
      this.COMMENT_API.delete.url({ referenceId, commentId }),
      {
        options: this.COMMENT_API.delete.options,
      },
    );
  }

  async insertImages({
    images,
    commentId,
    referenceId,
  }: InsertCommentImage & WriteCommentArgs): Promise<Comment> {
    const fetcher = new Responser();
    return await fetcher.fetchOne(
      this.COMMENT_API.insertImage.url({ referenceId, commentId }),
      {
        options: this.COMMENT_API.insertImage.options({ images }),
      },
    );
  }

  async deleteImages({
    images,
    referenceId,
    commentId,
  }: WriteCommentImage & WriteCommentArgs): Promise<Comment> {
    // this request returns updated comment, doesn't only images
    const fetcher = new Responser();
    return await fetcher.fetchOne(
      this.COMMENT_API.deleteImage.url({ referenceId, commentId }),
      {
        options: this.COMMENT_API.deleteImage.options({ images }),
      },
    );
  }
}
