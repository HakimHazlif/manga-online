'use client';

import Popup from '@/components/ui/containers/Popup';
import { useReader } from '@/context/ReaderProvider.context';
import { Chapter } from '@/features/chapter/types/chapter';
import { CommentableTypes } from '@/features/comment/enums/enums';
import { useClickOutside } from '@/hooks/useClickOutside';
import { IoClose } from 'react-icons/io5';
import Backdrop from '@/components/ui/containers/Backdrop';
import Comments from '@/features/comment/components/Comments';

const ChapterDropdowns = ({ chapter }: { chapter: Chapter }) => {
  const {
    commentsPopup,
    setCommentsPopup,
    commentsPopupRef,
    commentsButtonRef,
    handleCloseCommentsPopup,
  } = useReader();

  useClickOutside(
    [commentsButtonRef, commentsPopupRef],
    handleCloseCommentsPopup,
  );

  return (
    <>
      {commentsPopup && (
        <Backdrop onClose={() => setCommentsPopup(false)}>
          <div
            className="fixed bottom-0 left-0 right-0 mx-auto z-1002 md:w-3/4 sm:w-4/5 w-full h-[90vh] flex flex-col"
            ref={commentsPopupRef}
          >
            <Popup
              width="w-full"
              padding="py-4 px-8"
              background="bg-background"
              className="relative border border-color-6 flex-1 flex flex-col overflow-auto scrollbar-custom-1"
              radius="rounded-tl-xl rounded-tr-xl"
            >
              <Comments
                referenceId={chapter.id}
                type={CommentableTypes.chapters}
                isPopup
              />

              <button
                className="absolute top-1 left-1 hover:bg-surface-hover duration-200 transition-colors p-0.5 rounded-full cursor-pointer"
                onClick={() => setCommentsPopup(false)}
              >
                <IoClose size={30} />
              </button>
            </Popup>
          </div>
        </Backdrop>
      )}
    </>
  );
};

export default ChapterDropdowns;
