'use client';

import { useState } from 'react';
import ReactionPopup from './ReactionPopup';
import ReactionButton from './ReactionButton';
import { ReactionResponse, Reactions } from '@/features/comment/types/comment';
import { useReactionManagement } from '../_reaction/hooks/useReaction.management';

const CommentReaction = ({
  commentId,
  parentCommentId,
  userReact,
}: {
  commentId: string;
  parentCommentId?: string;
  userReact: ReactionResponse | undefined;
}) => {
  const [openReactions, setOpenReaction] = useState<boolean>(false);
  const {
    currentReact,
    handleAddingOrDeletingReaction,
    handleUpdatingOrAddingReaction,
  } = useReactionManagement({ commentId, parentCommentId, userReact });

  return (
    <div className="relative z-50">
      <ReactionButton
        currentReaction={currentReact}
        handleAddingOrDeletingReaction={handleAddingOrDeletingReaction}
        setOpenReaction={setOpenReaction}
      />

      {openReactions && (
        <ReactionPopup
          setOpenReaction={setOpenReaction}
          handleUpdatingOrAddingReaction={handleUpdatingOrAddingReaction}
        />
      )}
    </div>
  );
};

export default CommentReaction;
