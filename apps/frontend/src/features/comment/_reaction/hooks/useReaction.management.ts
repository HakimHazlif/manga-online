import { useQueryClient } from '@tanstack/react-query';
import { useCommentContext } from '@/context/CommentsProvider.context';
import { ReactionResponse, Reactions } from '../../types/comment';
import { useState } from 'react';
import { useReactions } from './useReactions';

export function useReactionManagement({
  commentId,
  parentCommentId,
  userReact,
}: {
  commentId: string;
  parentCommentId?: string;
  userReact: ReactionResponse | undefined;
}) {
  const [currentReact, setCurrentReact] = useState<Reactions | undefined>(
    userReact?.reactionType,
  );
  const queryClient = useQueryClient();
  const { referenceId, commentRoute } = useCommentContext();
  const { useAdd, useUpdate, useDelete } = useReactions();
  const { mutate: addReaction } = useAdd();
  const { mutate: updateReaction } = useUpdate();
  const { mutate: deleteReaction } = useDelete();

  function invalidateComments() {
    if (parentCommentId) {
      queryClient.invalidateQueries({
        queryKey: ['comments', commentRoute, parentCommentId],
      });
    } else if (referenceId)
      queryClient.invalidateQueries({
        queryKey: ['comments', commentRoute, referenceId],
      });
  }

  function handleAddingReaction(reactionType: Reactions) {
    setCurrentReact(reactionType);
    addReaction(
      { commentId, reactionType },
      {
        onSuccess: invalidateComments,
      },
    );
  }

  function handleUpdatingReaction(reactionType: Reactions) {
    setCurrentReact(reactionType);
    updateReaction(
      { commentId, reactionType },
      {
        onSuccess: invalidateComments,
      },
    );
  }

  function handleDeletingReaction() {
    setCurrentReact(undefined);
    if (userReact)
      deleteReaction(
        { commentId },
        {
          onSuccess: invalidateComments,
        },
      );
  }

  function handleAddingOrDeletingReaction(reactionType: Reactions) {
    if (userReact) handleDeletingReaction();
    else handleAddingReaction(reactionType);
  }

  function handleUpdatingOrAddingReaction(reactionType: Reactions) {
    if (userReact) handleUpdatingReaction(reactionType);
    else handleAddingReaction(reactionType);
  }

  return {
    handleAddingOrDeletingReaction,
    handleUpdatingOrAddingReaction,
    currentReact,
  };
}
