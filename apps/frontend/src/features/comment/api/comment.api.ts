import { API_BASE } from '@/config/api';
import { MANGA_ROUTE } from '@/features/manga/apis/manga.apis';
import { UpdateCommentBody } from '@manga-online/contracts';
import { CreateCommentArgs, CreateCommentBody } from '../types/createComment';
import { WriteCommentArgs } from '../types/WriteCommentArgs';
import { setCommentFormData } from '../utils/setCommentFormData';
import { InsertCommentImage, WriteCommentImage } from '../types/commentImage';
import { CommentApis } from '../types/comment.api';

const formatApiWithRequiredIds =
  (route: string) =>
  ({ referenceId, commentId }: WriteCommentArgs) =>
    `${route}/${referenceId}/comments/${commentId}`;

const formatApiWithOptionalParentId =
  (route: string) =>
  ({ referenceId, parentId = '' }: CreateCommentArgs) => {
    const replyRoute = parentId ? `/${parentId}` : parentId;

    return `${route}/${referenceId}/comments${replyRoute}`;
  };

const formatCommentImageApi =
  (route: string) => (commentIds: WriteCommentArgs) =>
    `${formatApiWithRequiredIds(route)(commentIds)}/images`;

export const setCommentRoute = (route: string): CommentApis => ({
  getOne: {
    url: ({ referenceId, commentId }: WriteCommentArgs) =>
      `${route}/${referenceId}/comments${commentId}`,
    options: {
      method: 'GET',
      credentials: 'include',
    },
  },

  getAll: {
    url: ({
      referenceId,
      commentId,
      page,
    }: {
      referenceId: string;
      commentId?: string | null;
      page: number;
    }) =>
      `${route}/${referenceId}/comments${commentId ? `/${commentId}/replies` : ''}?page=${page}&limit=5`,
    options: {
      method: 'GET',
    },
  },

  create: {
    url: formatApiWithOptionalParentId(route),
    options: (body: CreateCommentBody) => ({
      method: 'POST',
      body: setCommentFormData(body),
      credentials: 'include',
    }),
  },

  update: {
    url: formatApiWithRequiredIds(route),
    options: (body: UpdateCommentBody) => ({
      method: 'PATCH',
      body: JSON.stringify(body),
      credentials: 'include',
    }),
  },

  delete: {
    url: formatApiWithRequiredIds(route),
    options: {
      method: 'DELETE',
      credentials: 'include',
    },
  },

  insertImage: {
    url: formatCommentImageApi(route),
    options: (body: InsertCommentImage) => ({
      method: 'POST',
      credentials: 'include',
      body: setCommentFormData(body),
    }),
  },

  deleteImage: {
    url: formatCommentImageApi(route),
    options: (body: WriteCommentImage) => ({
      method: 'DELETE',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  },
});
