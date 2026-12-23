import { useComments } from './useComment';

export const useUpdateComment = () => {
  const { useUpdate } = useComments();
  const { isPending, mutateAsync } = useUpdate();

  return { updateComment: mutateAsync, isLodding: isPending };
};
