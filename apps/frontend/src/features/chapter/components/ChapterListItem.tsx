import { Chapter } from '@/features/chapter/types/chapter';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

const ChapterListItem = ({
  isCurrentSlug,
  chapter,
  handleCloseSelector,
}: {
  isCurrentSlug: boolean;
  chapter: Chapter;
  handleCloseSelector: () => void;
}) => {
  const router = useRouter();

  const chapterRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    if (isCurrentSlug) {
      chapterRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [isCurrentSlug]);

  return (
    <li
      ref={chapterRef}
      className={`px-4 py-2 cursor-pointer text-white ${isCurrentSlug ? 'bg-zinc-700' : 'hover:bg-zinc-700/50'}`}
      onClick={() => {
        router.push(`../${chapter?.slug}/1`);
        handleCloseSelector();
      }}
    >
      {chapter?.slug}
    </li>
  );
};

export default ChapterListItem;
