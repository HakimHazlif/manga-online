import SortButton from '@/components/ui/buttons/SortButton';
import FlexContainer from '@/components/ui/containers/FlexContainer';
import Heading from '@/components/ui/headings/Heading';

const ChaptersControlBar = () => {
  return (
    <FlexContainer
      jusifyContent="justify-between"
      className="mb-6 text-color-1"
    >
      <Heading.ThirdLevel>الفصول</Heading.ThirdLevel>

      <SortButton />
    </FlexContainer>
  );
};

export default ChaptersControlBar;
