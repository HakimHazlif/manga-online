'use client';

import SolidButton from '@/components/ui/buttons/SolidButton';
import FlexContainer from '@/components/ui/containers/FlexContainer';
import Page from '@/components/ui/containers/Page';
import Wrapper from '@/components/ui/containers/Wrapper';
import Heading from '@/components/ui/headings/Heading';
import Text from '@/components/ui/text/Text';
import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import { AuthApiService } from '@/features/auth/services/auth.api.service';
import { authError } from '@/store/slices/user.slice';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { IoCloseCircle } from 'react-icons/io5';

const FailedPage = () => {
  const router = useRouter();
  const params = useParams();
  const process = params.process as string;
  const dispatch = useAppDispatch();
  const { generalError } = useAppSelector(authError);
  const searchParams = useSearchParams();

  const email = searchParams.get('email');
  const currentEmail = searchParams.get('currentEmail');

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
          <IoCloseCircle size={60} className="text-red-500 mb-5" />

          <div className="text-center space-y-3">
            <Heading.FirstLevel fontSize="text-xl md:text-2xl lg:text-3xl">
              فشل {heading}
            </Heading.FirstLevel>
            {generalError && (
              <Text className="text-center" fontSize="text-sm md:text-base">
                {generalError}
              </Text>
            )}
          </div>

          <div className="mt-5 flex flex-col justify-center items-center gap-3">
            <Text>أعد إرسال رسالة أخرى لـ{heading}</Text>
            <SolidButton
              onClick={() => {
                if (
                  email &&
                  (process === 'confirm-update-email' ||
                    process === 'confirm-signup')
                ) {
                  dispatch(
                    AuthApiService.resendToken({
                      email:
                        process === 'confirm-update-email' && currentEmail
                          ? currentEmail
                          : email,
                      newEmail:
                        process === 'confirm-update-email' && currentEmail
                          ? email
                          : undefined,
                      process,
                    }),
                  )
                    .unwrap()
                    .then(() => {
                      router.push(`/check-email?process=${process}`);
                    });
                } else router.push('/signup');
              }}
            >
              {email ? 'إعادة الإرسال' : 'إعادة التسجيل'}
            </SolidButton>
          </div>
        </Wrapper>
      </FlexContainer>
    </Page>
  );
};

export default FailedPage;
