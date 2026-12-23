import { useComments } from './useComment';

export const useDeleteComment = () => {
  const { useRemove } = useComments();
  const { mutateAsync, isPending } = useRemove();

  return { deleteComment: mutateAsync, isLoading: isPending };
};
