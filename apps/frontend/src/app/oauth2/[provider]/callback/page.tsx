'use client';

import FlexContainer from '@/components/ui/containers/FlexContainer';
import Page from '@/components/ui/containers/Page';
import Spinner from '@/components/ui/loading/Spinner';
import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import { OAuthApiService } from '@/features/auth/_oauth/services/oauth.api.service';
import { authError, isLoggedIn } from '@/store/slices/user.slice';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BsExclamationCircle } from 'react-icons/bs';

const OAuthCallbackPage = () => {
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { generalError } = useAppSelector(authError);
  const isLogged = useAppSelector(isLoggedIn);
  const { provider } = useParams() as { provider: string };

  const [isProcessing, setIsProcessing] = useState<boolean>(true);

  useEffect(() => {
    const processOAuthCallback = async () => {
      const code = searchParams.get('code');
      const state = searchParams.get('state');
      const googleError = searchParams.get('error');

      if (googleError) {
        setIsProcessing(false);
        router.push(`/login?error=${encodeURIComponent(googleError)}`);

        return;
      }

      if (!code) {
        setIsProcessing(false);
        router.push('login?error=no_code');

        return;
      }

      let oauthProvider = provider;
      if (!oauthProvider && state) {
        try {
          const stateData = JSON.parse(atob(state));
          oauthProvider = stateData.provider;
        } catch (err) {
          console.error('Failed to parse state:', err);
        }
      }

      if (!oauthProvider) {
        setIsProcessing(false);
        router.push('login?error=invalid_provider');
        return;
      }

      try {
        await dispatch(
          OAuthApiService.handleOAuthCallback({
            provider: oauthProvider,
            code,
            state,
          }),
        ).unwrap();

        setIsProcessing(false);
        router.push('/');
      } catch (err) {
        setIsProcessing(false);
        router.push(`/login?error=${encodeURIComponent(String(err))}`);
      }
    };

    processOAuthCallback();
  }, [searchParams, dispatch, router, provider]);

  useEffect(() => {
    if (isLogged && !isProcessing) router.push('/');
  }, [isLogged, isProcessing, router]);

  return (
    <Page>
      <FlexContainer>
        <div className="text-center">
          {isProcessing ? (
            <>
              <div className="mb-6">
                <Spinner />
              </div>
              <h2 className="text-xl font-semibold text-primary-300 mb-2">
                جاري إتمام تسجيل الدخول...
              </h2>
              <p className="text-color-5">
                الرجاء الانتظار بينما نقوم بإعداد حسابك
              </p>
            </>
          ) : generalError ? (
            <>
              <div className="mb-6 text-red-500 flex justify-center items-center">
                <BsExclamationCircle size={40} className="" />
              </div>
              <h2 className="text-xl font-semibold text-primary-500 mb-2">
                حدث خطأ
              </h2>
              <p className="text-color-5 mb-4">{generalError?.toString()}</p>
              <button
                onClick={() => router.push('/login')}
                className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-400 duration-300 transition-colors cursor-pointer "
              >
                العودة لتسجيل الدخول
              </button>
            </>
          ) : null}
        </div>
      </FlexContainer>
    </Page>
  );
};

export default OAuthCallbackPage;
