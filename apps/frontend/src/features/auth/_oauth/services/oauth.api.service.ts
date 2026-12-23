import { SERVER_API } from '@/config/api';
import { Responser } from '@/lib/api/fetcher';
import { UserResponse } from '@/features/user/utils/userResponse.class';
import { OAuthProviders } from '@/features/auth/_oauth/enums/oauthProviders.enum';
import { OAuthCallbackParams } from '@/features/auth/_oauth/types/oauth';
import { UserData } from '@/features/user/types/user';
import { createAsyncThunk } from '@reduxjs/toolkit';

// TODO: there a codition in Fetcher that if credentials is 'include' then use fetchWithAuth.
// this is bad practice, because it is not necessary this condition to be correct always like login

export class OAuthApiService {
  static API_ROUTE = `${SERVER_API}/oauth`;

  static initiateOAuth = createAsyncThunk(
    'user/initiateOAuth',
    async (provider: OAuthProviders, { rejectWithValue }) => {
      const defaultErrorMsg = `فشل في الحصول على رابط ${provider}`;

      try {
        const options: RequestInit = {
          method: 'POST',
          credentials: 'include',
        };
        const fetcher = new Responser();
        const result = await fetcher.fetchOne<string>(
          `${this.API_ROUTE}/${provider}/url`,
          {
            options,
            defaultErrorMsg,
          },
        );

        window.location.href = result;

        return null;
      } catch (err) {
        return rejectWithValue((err as Error)?.message || defaultErrorMsg);
      }
    },
  );

  static handleOAuthCallback = createAsyncThunk(
    'user/oauthCallback',
    async (
      { provider, code, state }: OAuthCallbackParams,
      { rejectWithValue },
    ) => {
      const defaultErrorMsg = `فشل تسجيل الدخول عبر ${provider}`;

      try {
        const options: RequestInit = {
          method: 'POST',
          credentials: 'include',
          body: JSON.stringify({ code, state }),
        };
        const fetcher = new Responser();

        const result = await fetcher.fetchOne<UserData>(
          `${this.API_ROUTE}/${provider}/callback`,
          {
            options,
            defaultErrorMsg,
          },
        );

        return new UserResponse(result).toPlainObject();
      } catch (err) {
        return rejectWithValue((err as Error)?.message || defaultErrorMsg);
      }
    },
  );

  static linkOAuthAccount = createAsyncThunk(
    'user/linkGoogle',
    async ({ provider, code }: OAuthCallbackParams, { rejectWithValue }) => {
      const defaultErrorMsg = `فشل ربط الحساب مع ${provider}`;

      try {
        const options: RequestInit = {
          method: 'POST',
          credentials: 'include',
          body: JSON.stringify({ code }),
        };
        const fetcher = new Responser();

        const result = await fetcher.fetchOne<UserData>(
          `${this.API_ROUTE}/link/${provider}`,
          {
            options,
            defaultErrorMsg,
          },
        );

        return new UserResponse(result).toPlainObject();
      } catch (err) {
        return rejectWithValue((err as Error)?.message || defaultErrorMsg);
      }
    },
  );

  static unlinkOAuthAccount = createAsyncThunk(
    'user/unlinkGoogle',
    async (provider: string, { rejectWithValue }) => {
      const defaultErrorMsg = `فشل فك ارتباط الحساب مع ${provider}`;

      try {
        const options: RequestInit = {
          method: 'DELETE',
          credentials: 'include',
        };
        const fetcher = new Responser();

        const result = await fetcher.fetchOne<UserData>(
          `${this.API_ROUTE}/unlink/${provider}`,
          {
            options,
            defaultErrorMsg,
          },
        );

        return new UserResponse(result).toPlainObject();
      } catch (err) {
        return rejectWithValue((err as Error)?.message || defaultErrorMsg);
      }
    },
  );
}
