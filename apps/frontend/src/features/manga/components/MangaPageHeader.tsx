import FlexContainer from '@/components/ui/containers/FlexContainer';
import Heading from '@/components/ui/headings/Heading';
import Text from '@/components/ui/text/Text';
import { Manga } from '@/features/manga/types/manga';

const MangaPageHeader = ({ manga }: { manga: Manga }) => {
  const { name, otherNames, author, artist } = manga;

  return (
    <FlexContainer
      className="pb-2 h-full"
      direction="flex-col"
      jusifyContent="justify-between"
      alignItems="items-start"
      gap="gap-10"
    >
      <div>
        <Heading.FirstLevel>{name}</Heading.FirstLevel>
        <Text color="text-color-3 dark:text-shadow-lg">{otherNames}</Text>
      </div>

      <FlexContainer flexWrap="flex-wrap" gap="gap-2" jusifyContent="">
        {author && (
          <Heading.SecondLevel
            fontSize="xs:text-base text-sm"
            color="text-color-2"
          >
            المؤلف: {author}
          </Heading.SecondLevel>
        )}
        {author && artist && author !== artist && <span>&mdash;</span>}
        {author !== artist && artist && (
          <Heading.SecondLevel
            fontSize="xs:text-base text-sm"
            color="text-color-2"
          >
            الرسام: {artist}
          </Heading.SecondLevel>
        )}
      </FlexContainer>
    </FlexContainer>
  );
};

export default MangaPageHeader;
