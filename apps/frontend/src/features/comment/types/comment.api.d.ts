import { EndpointRequest } from '@/types/endpointRequest';

export type CommentApis = {
  getOne: EndpointRequest<WriteCommentArgs>;
  getAll: EndpointRequest<{
    referenceId: string;
    parentId?: string | null;
    page: number;
  }>;
  create: EndpointRequest<CreateCommentArgs, CreateCommentBody>;
  update: EndpointRequest<WriteCommentArgs, UpdateCommentBody>;
  delete: EndpointRequest<WriteCommentArgs>;
  insertImage: EndpointRequest<WriteCommentArgs, InsertCommentImage>;
  deleteImage: EndpointRequest<WriteCommentArgs, WriteCommentImage>;
};
