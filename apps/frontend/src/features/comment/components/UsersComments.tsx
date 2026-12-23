'use client';

import UserComment from './UserComment';
import { getMorphologyExpression } from '@/lib/date.helpers';
import LoadingUserComment from '@/components/ui/loading/LoadingUserComment';
import { useCommentList } from '../hooks/useCommentList';

const UsersComments = () => {
  const {
    comments,
    isLoading,
    remainingCount,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useCommentList();

  function handleShowMoreComments() {
    fetchNextPage();
  }

  return (
    <section className="bg-background py-8">
      <div className="flex flex-col gap-6">
        {isLoading
          ? Array.from({ length: 3 }, (_, i) => i).map((sk) => (
              <LoadingUserComment key={sk} />
            ))
          : comments?.map((comment, index) => (
              <UserComment
                key={comment.id}
                comment={comment}
                isLast={index === comments.length - 1}
              />
            ))}

        {isFetchingNextPage &&
          Array.from({ length: 3 }, (_, i) => i).map((sk) => (
            <LoadingUserComment key={sk} />
          ))}
      </div>

      {hasNextPage && (
        <button
          onClick={handleShowMoreComments}
          className="mt-6 text-color-2 hover:text-color-1 hover:underline cursor-pointer"
        >
          {isFetchingNextPage
            ? 'جاري تحميل المزيد...'
            : ` عرض المزيد من التعليقات (${getMorphologyExpression(remainingCount, 'تعليق', 'تعليقين', 'تعليقات')})`}
        </button>
      )}
    </section>
  );
};

export default UsersComments;
