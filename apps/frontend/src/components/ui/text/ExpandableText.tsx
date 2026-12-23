'use client';

import { useIsOverflowing } from '@/hooks/useIsOverflowing';
import { useState } from 'react';
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';

const ExpandableText = ({
  content,
  maxLines = 2,
}: {
  content: string;
  maxLines?: number;
}) => {
  const [isReadMore, setIsReadMore] = useState<boolean>(false);

  const [textRef, isOverflowing] = useIsOverflowing<HTMLParagraphElement>();

  return (
    <div className="w-full">
      <p
        ref={textRef}
        className="whitespace-pre-wrap w-full md:text-base text-sm space-y-4 text-color-1"
        style={
          !isReadMore
            ? {
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: maxLines,
              }
            : {}
        }
      >
        {content}
      </p>

      {isOverflowing && (
        <button
          onClick={() => setIsReadMore(!isReadMore)}
          className="mt-1 text-primary-300 hover:text-primary-400 font-medium transition-colors duration-200 cursor-pointer flex items-center gap-1 w-full justify-end sm:text-base text-sm"
        >
          {isReadMore ? (
            <>
              <span>عرض أقل</span>
              <IoIosArrowUp />
            </>
          ) : (
            <>
              <span>عرض المزيد</span>
              <IoIosArrowDown />
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default ExpandableText;
