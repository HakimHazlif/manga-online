'use client';

import SolidButton from '@/components/ui/buttons/SolidButton';
import FlexContainer from '@/components/ui/containers/FlexContainer';
import Page from '@/components/ui/containers/Page';
import Wrapper from '@/components/ui/containers/Wrapper';
import Heading from '@/components/ui/headings/Heading';
import Text from '@/components/ui/text/Text';
import { useParams, useRouter } from 'next/navigation';
import { FaCheckCircle } from 'react-icons/fa';

const SuccessPage = () => {
  const router = useRouter();
  const { process } = useParams();

  let heading: string;
  switch (process) {
    case 'confirm-signup':
      heading = 'تأكيد حسابك';
      break;
    case 'confirm-update-email':
      heading = 'تحديث بريدك الالكتروني';
      break;
    default:
      heading = 'تأكيد حسابك';
      break;
  }

  return (
    <Page>
      <FlexContainer className="h-screen">
        <Wrapper>
          <FaCheckCircle size={60} className="text-green-500 mb-5" />

          <div className="text-center">
            <Heading.FirstLevel fontSize="text-xl md:text-2xl lg:text-3xl">
              تم {heading} بنجاح
            </Heading.FirstLevel>
          </div>

          <div className="mt-5 flex flex-col justify-center items-center gap-3">
            <Text>عد إلى الصفحة الرئيسية</Text>
            <SolidButton onClick={() => router.push('/')}>
              الصفحة الرئيسية
            </SolidButton>
            {/* add other button for navigate to dashboard */}
          </div>
        </Wrapper>
      </FlexContainer>
    </Page>
  );
};

export default SuccessPage;
