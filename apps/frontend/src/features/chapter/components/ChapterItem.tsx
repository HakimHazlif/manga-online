import CircularButton from '@/components/ui/buttons/CircularButton';
import FlexContainer from '@/components/ui/containers/FlexContainer';
import Heading from '@/components/ui/headings/Heading';
import Text from '@/components/ui/text/Text';
import { getDateAgoFormat, isNewItemExpired } from '@/lib/date.helpers';
import { Chapter } from '@/features/chapter/types/chapter';
import Link from 'next/link';
import { FaDownload } from 'react-icons/fa';
import { ChapterDownloadButton } from './ChapterDownloadButton';

const ChapterItem = ({ chapter }: { chapter: Chapter }) => {
  const isNew = isNewItemExpired(chapter.createdAt);

  return (
    <FlexContainer
      jusifyContent="justify-between"
      className="xs:px-4 px-2 py-2 rounded-lg bg-surface-1 has-[.trigger:hover]:bg-surface-hover transition-colors "
      data-testid="chapter-element"
    >
      <Link
        href={`../${chapter.slug}/1`}
        className="flex-1 group trigger cursor-pointer"
      >
        <FlexContainer
          jusifyContent=""
          alignItems="xs:items-center items-start"
          gap="xs:gap-4 gap-2"
        >
          <div className="xs:w-10 w-7.5 xs:h-8 h-6.5 bg-linear-to-br from-primary-300 to-primary-500 rounded-lg flex items-center justify-center font-bold xs:text-sm text-xs">
            {chapter.number}
          </div>
          <div className="flex-1">
            <Heading.FourthLevel
              fontSize="xs:text-base text-sm"
              color="text-color-1 group-hover:text-primary-400"
              className="transition-colors flex flex-wrap gap-1"
            >
              <span>
                الفصل {chapter?.number}
                {chapter?.name && ':'}
              </span>
              <span>{chapter?.name}</span>
            </Heading.FourthLevel>

            <Text fontSize="xs:text-sm text-xs">
              {getDateAgoFormat(chapter.createdAt)}
            </Text>
          </div>
        </FlexContainer>
      </Link>

      <div
        className="grid sm:gap-3 xs:gap-2 gap-1 items-center"
        style={{
          gridAutoFlow: 'column',
        }}
      >
        {isNew && (
          <span className="bg-primary-500 text-white text-xs px-2 py-1 rounded-full">
            جديد
          </span>
        )}

        <ChapterDownloadButton chapter={chapter} />
      </div>
    </FlexContainer>
  );
};

export default ChapterItem;
