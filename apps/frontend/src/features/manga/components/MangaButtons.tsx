import FlexContainer from '@/components/ui/containers/FlexContainer';
import MangaBookmarkButton from '../../bookmark/_manga/components/MangaBookmarkButton';
import MangaFavoriteButton from '../../favorite/_manga/components/MangaFavoriteButton';
import ReadChapterButton from './ReadChapterButton';

const MangaButtons = ({
  firstChapterLink,
  mangaId,
}: {
  firstChapterLink: string;
  mangaId: string;
}) => {
  return (
    <div className="grid xs:grid-cols-[1fr_2fr] grid-flow-row sm:max-w-80 max-w-full gap-2">
      <ReadChapterButton firstChapterLink={firstChapterLink} />

      <FlexContainer className="w-full flex-1">
        <MangaBookmarkButton mangaId={mangaId} />

        <MangaFavoriteButton mangaId={mangaId} />
      </FlexContainer>
    </div>
  );
};

export default MangaButtons;
