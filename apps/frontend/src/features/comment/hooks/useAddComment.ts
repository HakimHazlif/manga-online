import { useComments } from './useComment';

export const useAddComment = () => {
  const { useAdd } = useComments();
  const { mutateAsync, isPending } = useAdd();

  return { createComment: mutateAsync, isLoading: isPending };
};
