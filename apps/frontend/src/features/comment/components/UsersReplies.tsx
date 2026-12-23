'use client';

import UserComment from './UserComment';
import LoadingUserComment from '@/components/ui/loading/LoadingUserComment';
import { useCommentList } from '../hooks/useCommentList';

const UsersReplies = ({ commentId }: { commentId: string }) => {
  const { comments, commentsCount, isLoading } = useCommentList({
    isReplies: true,
  });

  return (
    <div className="flex flex-col gap-6 mt-4">
      {isLoading
        ? Array.from({ length: 3 }, (_, i) => i).map((sk) => (
            <LoadingUserComment key={sk} />
          ))
        : comments?.map((reply, index) => (
            <UserComment
              key={reply.id}
              comment={reply}
              parentCommentId={commentId}
              depth={1}
              isLast={commentsCount - 1 === index}
            />
          ))}
    </div>
  );
};

export default UsersReplies;
