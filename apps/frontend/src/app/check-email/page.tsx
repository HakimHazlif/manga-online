'use client';

import { useAppSelector } from '@/hooks/globalState.hook';
import Wrapper from '@/components/ui/containers/Wrapper';
import ImageContainer from '@/components/ui/images/ImageContainer';
import Text from '@/components/ui/text/Text';
import FlexContainer from '@/components/ui/containers/FlexContainer';
import Page from '@/components/ui/containers/Page';
import { useSearchParams } from 'next/navigation';
import { CheckEmailProcesses } from '@/features/auth/enums/checkEmailProcesses';

const CheckEmailPage = () => {
  const { currentEmail } = useAppSelector((state) => state.user);
  const searchParams = useSearchParams();
  const process = searchParams.get('process');
  let processInArabic: string;

  switch (process) {
    case CheckEmailProcesses.PASSWORD_RESET:
      processInArabic = 'إعادة تعيين كلمة المرور';
      break;
    case CheckEmailProcesses.CONFIRM_SIGNUP:
      processInArabic = 'تأكيد الحساب';
      break;
    case CheckEmailProcesses.CONFIRM_UPDATE_EMAIL:
      processInArabic = 'تأكيد البريد الالكتروني الجديد';
      break;
    default:
      processInArabic = 'تأكيد الحساب';
  }

  return (
    <Page>
      <FlexContainer role="section" className="items-center h-screen">
        <Wrapper>
          <ImageContainer
            imgPath="/img/check-email.png"
            alt="check email"
            width="w-[5rem]"
            height="h-[5rem]"
          />

          <h1 className="text-3xl font-semibold mt-4 mb-6">
            تحقق من بريدك الإلكتروني
          </h1>
          <Text className="text-center">
            لقد أرسلنا إليك رسالة في العنوان البريدي الخاص بك{' '}
            <span className="text-color-1 font-semibold">{currentEmail}</span>{' '}
            تحتوي على رابط {processInArabic}.
            <br />
            يرجى التحقق من بريدك الإلكتروني ومتابعة التعليمات.
          </Text>
        </Wrapper>
      </FlexContainer>
    </Page>
  );
};

export default CheckEmailPage;
