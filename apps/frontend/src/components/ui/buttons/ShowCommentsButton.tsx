'use client';

import { useReader } from '@/context/ReaderProvider.context';
import { useCommentList } from '@/features/comment/hooks/useCommentList';
import { FaRegCommentDots } from 'react-icons/fa';

const ShowCommentsButton = () => {
  const { commentsCount } = useCommentList();
  const { setCommentsPopup, commentsButtonRef } = useReader();

  return (
    <button
      className="cursor-pointer text-gray-300 hover:text-white duration-200 transition-colors relative"
      onClick={() => setCommentsPopup((prev) => !prev)}
      ref={commentsButtonRef}
    >
      <FaRegCommentDots size={28} />
      <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full px-1 flex items-center justify-center text-xs">
        {commentsCount}
      </span>
    </button>
  );
};

export default ShowCommentsButton;
