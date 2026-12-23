'use client';

import ChapterItem from '@/features/chapter/components/ChapterItem';
import ChaptersControlBar from '@/features/chapter/components/ChaptersControlBar';
import Spinner from '@/components/ui/loading/Spinner';
import Pagination from '@/components/ui/Pagination';
import { useMangaChapters } from '@/features/chapter/hooks/useMangaChapters.hook';
import { Chapter } from '@/features/chapter/types/chapter';

const ChaptersPage = () => {
  const { chapters, pagination, isLoading } = useMangaChapters();

  const totalPages: number = pagination?.pages ?? 1;

  if (isLoading)
    return (
      <div className="py-20">
        <Spinner />
      </div>
    );

  return (
    <article className="bg-sureface-2 rounded-xl py-6 sm:px-6 xs:px-4 px-2 border border-color-6/50">
      <div className="space-y-3">
        <ChaptersControlBar />

        {chapters?.map((chapter: Chapter) => (
          <ChapterItem key={chapter.id} chapter={chapter} />
        ))}
      </div>

      <div className="pb-5 pt-10 flex justify-center">
        <Pagination totalPages={totalPages} />
      </div>
    </article>
  );
};

export default ChaptersPage;
