import ChapterDropdowns from '@/features/chapter/components/ChapterDropdowns';
import ChapterReader from '@/features/chapter/components/ChapterReader';
import ReaderHeader from '@/features/chapter/components/ReaderHeader';
import PagesListNavigation from '@/features/page/components/PagesListNavigation';
import CommentsContextProvider from '@/context/CommentsProvider.context';
import { ChapterApiService } from '@/features/chapter/services/chapter.api.service';
import { MangaApiService } from '@/features/manga/services/manga.api.service';
import { Manga } from '@/features/manga/types/manga';

const ChapterPage = async ({
  params,
}: {
  params: Promise<{
    slug: string;
    chapterSlug: string;
    pageNumber: string;
  }>;
}) => {
  const pageParams = await params;

  const manga: Manga = await MangaApiService.getBySlug(pageParams.slug);
  const chapter = await ChapterApiService.getCachedChapter({
    chapterSlug: pageParams.chapterSlug,
    mangaSlug: pageParams.slug,
  })();

  return (
    <CommentsContextProvider>
      <main className="absolute dark:bg-black bg-background inset-0 h-full w-full z-1000">
        <ReaderHeader mangaName={manga.name} chapter={chapter} />

        <ChapterReader chapter={chapter} />

        <PagesListNavigation />

        <ChapterDropdowns chapter={chapter} />
      </main>
    </CommentsContextProvider>
  );
};

export default ChapterPage;
