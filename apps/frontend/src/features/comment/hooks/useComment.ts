import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { mangaCommentApiService } from '../_manga/services/manga.api.service';
import { useCommentContext } from '@/context/CommentsProvider.context';
import toast from 'react-hot-toast';
import { Comment } from '../types/comment';
import { WriteCommentArgs } from '../types/WriteCommentArgs';
import { PaginationMetadata } from '@manga-online/contracts';
import { CommentApiService } from '../services/comment.api.service';
import { chapterCommentApiService } from '../_chapter/services/chapterComment.api.service';
import { CommentableTypes, UpdateCommentBody } from '@manga-online/contracts';

type CommentActions =
  'add' | 'update' | 'delete' | 'insertImages' | 'deleteImages';

const translateAction = (action: CommentActions = 'add') => {
  let procedure = 'إضافة';

  switch (action) {
    case 'add':
      procedure = 'إضافة';
      break;
    case 'update':
      procedure = 'تعديل';
      break;
    case 'delete':
      procedure = 'حذف';
      break;
    case 'insertImages':
      procedure = 'إضافة الصور إلى';
      break;
    case 'deleteImages':
      procedure = 'حذف الصور من';
  }

  return procedure;
};

const formatFulfilledMsg = (action: CommentActions = 'add') => {
  const procedure = translateAction(action);

  return `عملية ${procedure} التعليق تمت بنجاح`;
};

const formatErrorMsg = (action: CommentActions = 'add'): string => {
  const procedure = translateAction(action);

  return `عملية ${procedure} التعليق فشلت`;
};

export function useComments() {
  const { commentRoute, referenceId, parentId } = useCommentContext();
  const queryClient = useQueryClient();
  const oneKey = (commentId: string) => ['comment', commentId];
  const listKey = (containerId: string) => ['comments', containerId]; // containerId = referenceId or parentId
  let fulfilledMsg = formatFulfilledMsg('add');
  let errorMsg = formatErrorMsg('add');
  let commentApiService: CommentApiService;

  switch (commentRoute) {
    case CommentableTypes.manga:
      commentApiService = mangaCommentApiService;
      break;
    case CommentableTypes.chapters:
      commentApiService = chapterCommentApiService;
      break;
    // case CommentableTypes.posts:
    // commentApiService = postCommentApiService
    // break
    default:
      throw new Error(`commentRoute must be manga, chapters, or posts`);
  }

  const onError = (error: unknown) => {
    let message = errorMsg;
    // If it's a native Error
    if (error instanceof Error) {
      message = error.message || errorMsg;
    }
    toast.error(message);
  };

  const commonInitniteQueryOptions = {
    getNextPageParam: (lastPage: {
      data: Comment[];
      pagination: PaginationMetadata;
    }) => {
      const { pagination } = lastPage;

      if (pagination.pages > pagination.page) {
        return pagination.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
  };

  const useOne = (commentId: string) =>
    useQuery({
      queryKey: oneKey(commentId),
      queryFn: () => {
        return commentApiService.getOne({
          commentId,
          referenceId: referenceId as string,
        });
      },
      enabled: !!commentId && !!referenceId,
    });

  const useList = () =>
    useInfiniteQuery({
      queryKey: listKey(referenceId as string),
      queryFn: ({ pageParam }) => {
        return commentApiService.getAll({
          referenceId: referenceId as string,
          page: pageParam,
        });
      },
      ...commonInitniteQueryOptions,
      enabled: !!referenceId,
    });

  const useReplies = () =>
    useInfiniteQuery({
      queryKey: listKey(parentId as string),
      queryFn: ({ pageParam }) => {
        return commentApiService.getAll({
          referenceId: referenceId as string,
          commentId: parentId,
          page: pageParam,
        });
      },
      ...commonInitniteQueryOptions,
      enabled: !!referenceId && !!parentId,
    });

  const useAdd = () =>
    useMutation({
      mutationFn: commentApiService.create,
      onMutate: () => {
        errorMsg = formatErrorMsg('add');
        fulfilledMsg = formatFulfilledMsg('add');
      },
      onSuccess: (data): void => {
        const containerId = data.parentId || data.referenceId;
        queryClient.invalidateQueries({ queryKey: listKey(containerId) });
        toast.success(fulfilledMsg);
      },
      onError,
    });

  const useUpdate = () =>
    useMutation<Comment, unknown, WriteCommentArgs & UpdateCommentBody, void>({
      mutationFn: commentApiService.update,
      onMutate: () => {
        errorMsg = formatErrorMsg('update');
        fulfilledMsg = formatFulfilledMsg('update');
      },
      onSuccess: (data: Comment, variables: WriteCommentArgs): void => {
        const containerId = data.parentId || data.referenceId;
        queryClient.invalidateQueries({ queryKey: listKey(containerId) });
        queryClient.invalidateQueries({ queryKey: oneKey(data.id) });
        // Explaining: why I comment notification toast out.
        // Because updating comment has many cases. therefor we will use mutate onSuccess option within a component
        // toast.success(fulfilledMsg);
      },
      onError,
    });

  const useRemove = () =>
    useMutation({
      mutationFn: commentApiService.delete,
      onMutate: () => {
        errorMsg = formatErrorMsg('delete');
        fulfilledMsg = formatFulfilledMsg('delete');
      },
      onSuccess: (_, variables: WriteCommentArgs): void => {
        // Explaining: Even we don't use parentId in delete callback, we included it to finally invalidate the list that target belong to.
        const containerId = variables.parentId || variables.referenceId;
        queryClient.invalidateQueries({ queryKey: listKey(containerId) });
        queryClient.removeQueries({
          queryKey: oneKey(variables.commentId),
        });

        toast.success(fulfilledMsg);
      },
      onError,
    });

  const useAddImages = () =>
    useMutation({
      mutationFn: commentApiService.insertImages,
      onMutate: () => {
        errorMsg = formatErrorMsg('insertImages');
        fulfilledMsg = formatFulfilledMsg('insertImages');
      },
      onSuccess: (_, variables): void => {
        const containerId = variables.parentId || variables.referenceId;
        queryClient.invalidateQueries({ queryKey: listKey(containerId) });
        queryClient.invalidateQueries({
          queryKey: oneKey(variables.commentId),
        });

        toast.success(fulfilledMsg);
      },
      onError,
    });

  const useDeleteImages = () =>
    useMutation({
      mutationFn: commentApiService.deleteImages,
      onMutate: () => {
        errorMsg = formatErrorMsg('deleteImages');
        fulfilledMsg = formatFulfilledMsg('deleteImages');
      },
      onSuccess: (_, variables): void => {
        // May be we won't need to invalidate full list
        const containerId = variables.parentId || variables.referenceId;
        queryClient.invalidateQueries({ queryKey: listKey(containerId) });
        queryClient.invalidateQueries({
          queryKey: oneKey(variables.commentId),
        });

        toast.success(fulfilledMsg);
      },
      onError,
    });

  return {
    useList,
    useReplies,
    useAdd,
    useUpdate,
    useRemove,
    useOne,
    useAddImages,
    useDeleteImages,
  };
}
