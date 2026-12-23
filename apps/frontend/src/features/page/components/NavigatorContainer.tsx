import PageNavigationButton from '@/components/ui/buttons/PageNavigationButton';
import FlexContainer from '@/components/ui/containers/FlexContainer';
import { useReader } from '@/context/ReaderProvider.context';
import { useRouter } from 'next/navigation';
import { ReactNode } from 'react';
import {
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
  MdOutlineArrowBackIos,
  MdOutlineArrowForwardIos,
} from 'react-icons/md';

const NavigatorContainer = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const { readerState, readerToggles, goToNextPage, goToPreviousPage } =
    useReader();
  const { showFooter } = readerToggles;
  const { pageSlugs, isFirstPage, isLastPage, readDirection } = readerState;
  const { nextSlug, prevSlug } = pageSlugs;

  return (
    <FlexContainer
      className={`relative md:w-2/3 w-full transition-opacity duration-200 delay-100 ${showFooter ? 'opacity-100' : 'opacity-0'}`}
      gap="gap-2"
    >
      <PageNavigationButton
        title="الفصل السابق"
        handleNavigation={() => router.push(`../${prevSlug}/1`)}
        isInvisible={!prevSlug}
        marginX="ml-5"
      >
        {readDirection === 'to-left' ? (
          <MdKeyboardDoubleArrowRight size={35} />
        ) : (
          <MdKeyboardDoubleArrowLeft size={35} />
        )}
      </PageNavigationButton>
      <PageNavigationButton
        title="الصفحة السابقة"
        isInvisible={!prevSlug && isFirstPage}
        handleNavigation={() => goToPreviousPage()}
      >
        {readDirection === 'to-left' ? (
          <MdOutlineArrowForwardIos size={20} />
        ) : (
          <MdOutlineArrowBackIos size={20} />
        )}
      </PageNavigationButton>
      {children}
      <PageNavigationButton
        title="الصفحة التالية"
        isInvisible={!nextSlug && isLastPage}
        handleNavigation={() => goToNextPage()}
      >
        {readDirection === 'to-left' ? (
          <MdOutlineArrowBackIos size={20} />
        ) : (
          <MdOutlineArrowForwardIos size={20} />
        )}
      </PageNavigationButton>
      <PageNavigationButton
        title="الفصل التالي"
        handleNavigation={() => router.push(`../${nextSlug}/1`)}
        isInvisible={!nextSlug}
        marginX="mr-5"
      >
        {readDirection === 'to-left' ? (
          <MdKeyboardDoubleArrowLeft size={35} />
        ) : (
          <MdKeyboardDoubleArrowRight size={35} />
        )}
      </PageNavigationButton>
    </FlexContainer>
  );
};

export default NavigatorContainer;
