'use client';

import { Dispatch, SetStateAction } from 'react';
import UsersReplies from './UsersReplies';
import ShowRepliesThread from '@/components/ui/lines/ShowRepliesThread';
import { getMorphologyExpression } from '@/lib/date.helpers';
import LoadingUserComment from '@/components/ui/loading/LoadingUserComment';
import { useCommentList } from '../hooks/useCommentList';

const CommentReplies = ({
  repliesCount,
  commentId,
  showReplies,
  setShowReplies,
}: {
  repliesCount: number;
  commentId: string;
  showReplies: boolean;
  setShowReplies: Dispatch<SetStateAction<boolean>>;
}) => {
  const { hasNextPage, isFetchingNextPage, fetchNextPage, remainingCount } =
    useCommentList({ isReplies: true });

  return (
    <div className="relative">
      {showReplies && <UsersReplies commentId={commentId} />}

      {!showReplies && (
        <div className="mt-4 relative">
          <>
            <button
              onClick={() => setShowReplies(true)}
              className="cursor-pointer text-color-2 hover:text-color-1 hover:underline relative z-[70]"
            >
              {repliesCount === 1 ? 'عرض رد واحد' : 'عرض الردود'} (
              {repliesCount})
            </button>

            <ShowRepliesThread />
          </>
        </div>
      )}

      {isFetchingNextPage && (
        <div className="flex flex-col gap-6 mt-4">
          {Array.from({ length: 3 }, (_, i) => i).map((sk) => (
            <LoadingUserComment key={sk} />
          ))}
        </div>
      )}

      {showReplies && hasNextPage && (
        <div className="mt-4 relative">
          <>
            <button
              onClick={() => fetchNextPage()}
              className="cursor-pointer text-color-2 hover:text-color-1 hover:underline relative z-[70]"
            >
              {isFetchingNextPage
                ? 'جاري تحميل المزيد...'
                : ` عرض المزيد من الردود (${getMorphologyExpression(remainingCount, 'رد', 'ردين', 'ردود')})`}
            </button>

            <ShowRepliesThread />
          </>
        </div>
      )}
    </div>
  );
};

export default CommentReplies;
