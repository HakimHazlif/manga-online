import FlexContainer from '@/components/ui/containers/FlexContainer';
import Heading from '@/components/ui/headings/Heading';
import { Chapter } from '@/features/chapter/types/chapter';
import Link from 'next/link';

const ChapterInfo = ({
  mangaName,
  chapter,
}: {
  mangaName: string;
  chapter: Chapter;
}) => {
  const { number, name } = chapter;
  return (
    <FlexContainer jusifyContent="justify-between" alignItems="items-start">
      <div className="border-r-2 border-primary-400 pr-2">
        <Link href={'../'}>
          <Heading.FirstLevel fontSize="text-xl" color="text-white">
            {mangaName}
          </Heading.FirstLevel>
        </Link>

        <FlexContainer jusifyContent="justify-start">
          <Heading.SecondLevel fontSize="text-base" color="text-gray-200">
            الفصل {number}
            <span>&#58;</span>
            {name}
          </Heading.SecondLevel>
        </FlexContainer>
      </div>
    </FlexContainer>
  );
};

export default ChapterInfo;
