import FlexContainer from '@/components/ui/containers/FlexContainer';
import Heading from '@/components/ui/headings/Heading';
import { useCommentList } from '../hooks/useCommentList';

const CommentsHeader = () => {
  const { commentsCount } = useCommentList();
  return (
    <FlexContainer
      role="section"
      jusifyContent=""
      className="text-color-1 border-b border-color-6/50 pb-2"
      gap="gap-4"
    >
      <Heading.ThirdLevel>تعليقات</Heading.ThirdLevel>
      <div className="py-0.5 md:px-4 sm:px-3 px-2.5 rounded-full bg-primary-400 text-white md:text-base sm:text-sm text-xs">
        <p>{commentsCount}</p>
      </div>
    </FlexContainer>
  );
};

export default CommentsHeader;
