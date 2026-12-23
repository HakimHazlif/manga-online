export interface CreateCommentArgs {
  referenceId: string;
  parentId?: string | null;
}

export interface CreateCommentBody {
  content: string;
  images: (File | null | undefined)[] | undefined;
}
