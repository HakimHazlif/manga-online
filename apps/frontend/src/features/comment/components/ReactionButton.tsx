import CommentableButton from '@/components/ui/buttons/CommentableButton';
import ReactionIcon from '@/components/ui/icons/ReactionIcon';
import { reactions } from '@/constants/elements';
import { Reactions, ReactionType } from '@/features/comment/types/comment';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { AiOutlineLike } from 'react-icons/ai';

const ReactionButton = ({
  currentReaction,
  setOpenReaction,
  handleAddingOrDeletingReaction,
}: {
  currentReaction: Reactions | undefined;
  setOpenReaction: Dispatch<SetStateAction<boolean>>;
  handleAddingOrDeletingReaction: (react: Reactions) => void;
}) => {
  const [currentIcon, setCurrentIcon] = useState<ReactionType | undefined>(
    undefined,
  );

  useEffect(() => {
    const icon = reactions.find((r) => r.name === currentReaction);
    setCurrentIcon(icon);
  }, [currentReaction]);

  return (
    <CommentableButton
      onMouseEnter={() => {
        setOpenReaction(true);
      }}
      onMouseLeave={() => {
        setOpenReaction(false);
      }}
      onClick={() => {
        handleAddingOrDeletingReaction('like');
        setOpenReaction(false);
      }}
    >
      {currentIcon && currentReaction ? (
        <>
          <ReactionIcon currentIcon={currentIcon} />
          <span
            className="text-sm"
            style={{
              color: currentIcon.iconColor,
            }}
          >
            {currentIcon.arabicName}
          </span>
        </>
      ) : (
        <AiOutlineLike />
      )}
    </CommentableButton>
  );
};

export default ReactionButton;
