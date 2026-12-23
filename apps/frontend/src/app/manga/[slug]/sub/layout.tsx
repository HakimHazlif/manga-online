import MangaButtons from '@/features/manga/components/MangaButtons';
import MangaCategories from '@/features/manga/components/MangaCategories';
import MangaContentSection from '@/features/manga/components/MangaContentSection';
import MangaPageHeader from '@/features/manga/components/MangaPageHeader';
import MangaPoster from '@/features/manga/components/MangaPoster';
import MangaStats from '@/features/manga/components/MangaStats';
import UserRating from '@/features/user/components/UserRating';
import HeaderCover from '@/components/layout/hero/HeaderCover';
import FlexContainer from '@/components/ui/containers/FlexContainer';
import Page from '@/components/ui/containers/Page';
import ExpandableText from '@/components/ui/text/ExpandableText';
import { ChapterApiService } from '@/features/chapter/services/chapter.api.service';
import { MangaApiService } from '@/features/manga/services/manga.api.service';
import { Chapter } from '@/features/chapter/types/chapter';
import { Manga } from '@/features/manga/types/manga';
import { MetadataType } from '@/types/Metadata';
import { ReactNode } from 'react';

const MangaLayout = async ({
  params,
  children,
}: {
  params: Promise<{
    slug: string;
  }>;
  children: ReactNode;
}) => {
  const { slug } = await params;
  const manga: Manga = await MangaApiService.getBySlug(slug);
  const firstChapter: Chapter = await ChapterApiService.getFirst(manga.id);

  const { id, name, status, summary, categories } = manga;

  return (
    <Page id="chapter-info">
      <div className="blur-md absolute inset-0 max-h-150 z-[-1000]">
        <HeaderCover backdrop={slug} alt={`${name} cover`} height="h-[600px]" />
      </div>

      <div className="flex items-start gap-5">
        <FlexContainer
          className="md:max-w-59 sm:max-w-47"
          direction="flex-col"
          gap="gap-3"
        >
          <MangaPoster slug={slug} name={name} status={status} />

          <div className="max-xs:hidden">
            <UserRating mangaId={id} />
          </div>
        </FlexContainer>

        <div className="flex-1 flex flex-col">
          <MangaPageHeader manga={manga} />

          <div className="py-4 relative flex-1">
            <div className="absolute w-[500vw] top-0 positive-left h-screen bg-background -z-10 overflow-hidden"></div>

            <div className="max-xs:hidden mb-6">
              <MangaCategories categories={categories} />

              {/* TODO: add a request to merge the guest rating as soon as the user logs in or signs up */}
              <MangaStats mangaId={id} />
            </div>

            <div className="max-sm:hidden">
              <MangaButtons
                firstChapterLink={`/manga/${slug}/${firstChapter?.slug}/1`}
                mangaId={id}
              />
            </div>
          </div>

          <div className="mt-2 max-md:hidden">
            {summary && <ExpandableText content={summary} />}
          </div>
        </div>
      </div>

      <div className="xs:hidden mt-4 space-y-4">
        <UserRating mangaId={id} />

        <MangaCategories categories={categories} />

        <MangaStats mangaId={id} />
      </div>

      <div className="sm:hidden my-4">
        <MangaButtons
          firstChapterLink={`/manga/${slug}/${firstChapter?.slug}/1`}
          mangaId={id}
        />
      </div>

      <div className="mt-3 md:hidden">
        {summary && <ExpandableText content={summary} />}
      </div>

      <MangaContentSection>{children}</MangaContentSection>
    </Page>
  );
};

export default MangaLayout;
