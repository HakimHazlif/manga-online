'use client';

import FlexContainer from '@/components/ui/containers/FlexContainer';
import Logo from '@/components/ui/images/Logo';
import ChaptersNavigations from '../../page/components/ChaptersNavigations';
import { useReader } from '@/context/ReaderProvider.context';
import ChapterInfo from './ChapterInfo';
import { Chapter } from '@/features/chapter/types/chapter';
import { useEffect } from 'react';
import { useCommentContext } from '@/context/CommentsProvider.context';
import { CommentableTypes } from '@/features/comment/enums/enums';
import ReaderSettingsButton from '@/components/ui/buttons/ReaderSettingsButton';
import ShowCommentsButton from '@/components/ui/buttons/ShowCommentsButton';

const ReaderHeader = ({
  mangaName,
  chapter,
}: {
  mangaName: string;
  chapter: Chapter;
}) => {
  const { readerToggles, dispatchToggles } = useReader();
  const { setReferenceId, setCommentRoute } = useCommentContext();

  useEffect(() => {
    setReferenceId(chapter.id);
    setCommentRoute(CommentableTypes.chapters);
  }, [chapter.id]);

  return (
    <FlexContainer
      role="section"
      jusifyContent="justify-between"
      className={`w-full transition-[height,background-color] duration-400 ease-out fixed padding-x inset-0 z-1000 ${readerToggles.showHeader ? 'h-18 bg-black/70' : 'h-6'}`}
      onMouseEnter={() => dispatchToggles({ type: 'open-header' })}
      onMouseLeave={() => dispatchToggles({ type: 'close-header' })}
    >
      {readerToggles.showHeader && (
        <>
          <FlexContainer gap="gap-5">
            <Logo />
            <ChapterInfo mangaName={mangaName} chapter={chapter} />
          </FlexContainer>

          <FlexContainer gap="gap-5">
            <ChaptersNavigations />
            <ShowCommentsButton />
            <ReaderSettingsButton />
          </FlexContainer>
        </>
      )}
    </FlexContainer>
  );
};

export default ReaderHeader;
