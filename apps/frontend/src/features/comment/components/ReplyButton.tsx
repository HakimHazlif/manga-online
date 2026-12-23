import CommentableButton from '@/components/ui/buttons/CommentableButton';
import { FaRegCommentDots } from 'react-icons/fa';

const ReplyButton = ({
  handleOpenCommentInput,
}: {
  handleOpenCommentInput: () => void;
}) => {
  return (
    <CommentableButton onClick={handleOpenCommentInput}>
      <FaRegCommentDots />
      <span className="text-sm">رد</span>
    </CommentableButton>
  );
};

export default ReplyButton;
