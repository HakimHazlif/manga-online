'use client';

import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import { OAuthApiService } from '@/features/auth/_oauth/services/oauth.api.service';
import { authStatus } from '@/store/slices/user.slice';
import { OAuthProviders } from '@/features/auth/_oauth/enums/oauthProviders.enum';

const XButton = () => {
  const dispatch = useAppDispatch();
  const status = useAppSelector(authStatus);

  const handleXLogin = () => {
    dispatch(OAuthApiService.initiateOAuth(OAuthProviders.X));
  };

  return (
    <button
      onClick={handleXLogin}
      disabled={status === 'loading'}
      className="w-full flex items-center justify-center gap-3 px-6 py-3.5 bg-black text-white rounded-lg font-medium transition-all duration-300 hover:bg-black/50 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
      <span>تسجيل الدخول بواسطة X</span>
    </button>
  );
};

export default XButton;
