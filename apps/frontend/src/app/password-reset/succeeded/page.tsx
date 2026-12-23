'use client';

import SolidButton from '@/components/ui/buttons/SolidButton';
import FlexContainer from '@/components/ui/containers/FlexContainer';
import Page from '@/components/ui/containers/Page';
import Wrapper from '@/components/ui/containers/Wrapper';
import Heading from '@/components/ui/headings/Heading';
import Text from '@/components/ui/text/Text';
import { useRouter } from 'next/navigation';
import { FaCheckCircle } from 'react-icons/fa';

const SuccessfulPasswordResetPage = () => {
  const router = useRouter();

  return (
    <Page>
      <FlexContainer className="h-screen">
        <Wrapper>
          <FaCheckCircle size={60} className="text-green-500 mb-5" />

          <div className="text-center">
            <Heading.FirstLevel fontSize="text-xl md:text-2xl lg:text-3xl">
              تم إعادة تعيين كلمة المرور بنجاح
            </Heading.FirstLevel>
          </div>

          <div className="mt-5 flex flex-col justify-center items-center gap-3">
            <Text>يتعين عليك تسجيل الدخول للاستمرار</Text>
            <SolidButton onClick={() => router.push('/login')}>
              تسجيل الدخول
            </SolidButton>
          </div>
        </Wrapper>
      </FlexContainer>
    </Page>
  );
};

export default SuccessfulPasswordResetPage;
