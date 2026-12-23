'use client';

import Spinner from '@/components/ui/loading/Spinner';
import Wrapper from '@/components/ui/containers/Wrapper';
import Text from '@/components/ui/text/Text';
import FlexContainer from '@/components/ui/containers/FlexContainer';
import Page from '@/components/ui/containers/Page';
import { useConfirmEmail } from '@/features/auth/hooks/useConfirmEmail';

const ConfirmEmailPage = () => {
  useConfirmEmail();

  return (
    <Page>
      <FlexContainer className="h-screen">
        <Wrapper>
          <div className="flex flex-col justify-center items-center gap-10">
            <Text
              color="text-color-1"
              fontSize="text-base md:text-lg lg:text-xl"
            >
              جاري تأكيد حسابك...
            </Text>
            <Spinner size={50} />
          </div>
        </Wrapper>
      </FlexContainer>
    </Page>
  );
};

export default ConfirmEmailPage;
