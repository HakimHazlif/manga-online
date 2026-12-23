'use client';

import FlexContainer from '@/components/ui/containers/FlexContainer';
import CommentReaction from './CommentReaction';
import ReplyButton from './ReplyButton';
import { MemeberUser } from '@/features/user/types/user';
import CommentOptions from './CommentOptions';
import CommentFormik from '@/features/comment/components/CommentFormik';
import { useCommentContext } from '@/context/CommentsProvider.context';
import {
  ReactionResponse,
  ReactionType,
} from '@/features/comment/types/comment';
import { user as currentUser } from '@/store/slices/user.slice';
import { useAppSelector } from '@/hooks/globalState.hook';
import { useMemo } from 'react';
import { reactions } from '@/constants/elements';
import ReactionIcon from '@/components/ui/icons/ReactionIcon';

const CommentActions = ({
  user,
  commentId,
  usersReaction,
  parentCommentId,
  isHidden = false,
}: {
  user: MemeberUser;
  commentId: string;
  usersReaction: ReactionResponse[];
  parentCommentId?: string;
  isHidden?: boolean;
}) => {
  const { id: userId } = useAppSelector(currentUser);
  const { setOpenCommentField, openCommentField, setParentId } =
    useCommentContext();

  const userReact: ReactionResponse | undefined = useMemo(
    () => usersReaction.find((r) => r.userId === userId),
    [usersReaction, userId],
  );

  const othersReaction: ReactionResponse[] = useMemo(() => {
    return usersReaction.filter((r) => r.userId !== userId);
  }, [usersReaction, userId]);

  const reactionsCount: number = useMemo(() => {
    return othersReaction.length + (userReact ? 1 : 0);
  }, [othersReaction.length, userReact]);

  const topThreeReactions: ReactionType[] = useMemo(() => {
    const reactionCounts: Record<string, number> = {};

    othersReaction.forEach((r) => {
      if (reactionCounts[r.reactionType]) reactionCounts[r.reactionType]++;
      else reactionCounts[r.reactionType] = 1;
    });

    const top3 = Object.entries(reactionCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map((el) => el[0]);

    return reactions.filter((el) => top3.includes(el.name));
  }, [othersReaction]);

  return (
    <div className="mt-4">
      <FlexContainer
        jusifyContent="justify-between"
        className="relative -right-2.5"
      >
        <FlexContainer>
          <CommentReaction
            commentId={commentId}
            parentCommentId={parentCommentId}
            userReact={userReact}
          />

          {reactionsCount > 0 && (
            <div>
              <p>{reactionsCount}</p>
            </div>
          )}

          <ReplyButton
            handleOpenCommentInput={() => {
              setOpenCommentField(commentId);
              setParentId(parentCommentId);
            }}
          />
          <CommentOptions
            user={user}
            commentId={commentId}
            parentCommentId={parentCommentId}
            isHidden={isHidden}
          />
        </FlexContainer>

        <div className="flex relative z-10">
          {topThreeReactions.map((el) => (
            <ReactionIcon key={el.name} currentIcon={el} size={18} />
          ))}
        </div>
      </FlexContainer>

      {openCommentField === commentId && (
        <div className="mt-3">
          <CommentFormik
            rows={2}
            commentId={commentId}
            addCancelButton
            isReply
          />
        </div>
      )}
    </div>
  );
};

export default CommentActions;
