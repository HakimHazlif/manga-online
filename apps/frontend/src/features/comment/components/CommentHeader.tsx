import FlexContainer from '@/components/ui/containers/FlexContainer';
import Heading from '@/components/ui/headings/Heading';
import { getDateAgoFormat } from '@/lib/date.helpers';

const CommentHeader = ({
  username,
  createdAt,
}: {
  username: string;
  createdAt: Date;
}) => {
  return (
    <FlexContainer
      alignItems="items-end"
      jusifyContent=""
      className="sm:mt-0.5 xs:mt-1 mt-1.5"
    >
      <Heading.ThirdLevel
        fontSize="sm:text-xl xs:text-lg text-base"
        fontWidth="font-semibold"
        color="text-color-1"
      >
        {username}
      </Heading.ThirdLevel>

      <Heading.FourthLevel
        fontSize="sm:text-base xs:text-sm text-xs"
        color="text-color-4"
        fontWidth="font-normal"
      >
        منذ {getDateAgoFormat(createdAt)}
      </Heading.FourthLevel>
    </FlexContainer>
  );
};

export default CommentHeader;
