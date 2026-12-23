import { Comment } from '../types/comment';
import { useComments } from './useComment';

export const useComment = (commentId: string) => {
  // const { socket } = useSocket();
  const { useOne } = useComments();
  const { isLoading, error, data } = useOne(commentId);

  return {
    isLoading,
    error,
    comment: data as Comment,
  };
};
