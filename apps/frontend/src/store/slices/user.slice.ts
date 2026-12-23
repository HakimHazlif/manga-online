'use client';

import { ThemeStatus } from '@/features/user/enums/user.enum';
import { createSlice, isAnyOf } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { User } from '@/features/user/types/user';
import { AuthApiService } from '@/features/auth/services/auth.api.service';
import { UserApiService } from '@/features/user/services/user.api.service';
import { OAuthApiService } from '@/features/auth/_oauth/services/oauth.api.service';

const confirmEmail = AuthApiService.confirmEmail;
const login = AuthApiService.login;
const logout = AuthApiService.logout;
const passwordForget = AuthApiService.passwordForget;
const passwordReset = AuthApiService.passwordReset;
const resendToken = AuthApiService.resendToken;
const signup = AuthApiService.signup;
const updateEmail = AuthApiService.updateEmail;
const updatePassword = AuthApiService.updatePassword;
const updateUsername = AuthApiService.updateUsername;

const updateAvatar = UserApiService.updateAvatar;
const updateUserData = UserApiService.updateUserData;
const getMe = UserApiService.getMe;

const handleOAuthCallback = OAuthApiService.handleOAuthCallback;
const initiateOAuth = OAuthApiService.initiateOAuth;
const linkOAuthAccount = OAuthApiService.linkOAuthAccount;
const unlinkOAuthAccount = OAuthApiService.unlinkOAuthAccount;

export type InitialState = {
  user: User;
  currentEmail: string;
  status: string;
  isLoggedIn: boolean;
  /** True once the session is known: `getMe` has settled or the user signed in. */
  sessionChecked: boolean;
  isOAuth: boolean;
  theme: ThemeStatus;
  errors: {
    generalError: string | null;
    loginError: string | null;
    signupError: string | null;
    usernameError: string | null;
    emailFormError: string | null;
    passwordFormError: string | null;
    passwordForgetError: string | null;
    passwordResetError: string | null;
  };
};

const getInitialTheme = (): ThemeStatus => {
  if (typeof window !== 'undefined') {
    return (
      (localStorage.getItem('theme') as ThemeStatus | undefined) ??
      ThemeStatus.Dark
    );
  }
  return ThemeStatus.Dark;
};

export const initialState: InitialState = {
  user: {
    id: '',
    providerId: undefined,
    authProvider: undefined,
    username: '',
    email: '',
    bio: '',
    avatar: '',
    createdAt: '',
    updatedAt: '',
    lastLogin: '',
  },
  currentEmail: '',
  status: 'idle',
  isLoggedIn: false,
  sessionChecked: false,
  isOAuth: false,
  theme: getInitialTheme(),
  errors: {
    generalError: null,
    loginError: null,
    signupError: null,
    usernameError: null,
    emailFormError: null,
    passwordFormError: null,
    passwordForgetError: null,
    passwordResetError: null,
  },
};

const authSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    themeToggleByGuest: (state, action) => {
      state.theme = action.payload as ThemeStatus;
      localStorage.setItem('theme', action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logout.fulfilled, (state) => {
        state.user = initialState.user;
        state.status = initialState.status;
        state.isLoggedIn = initialState.isLoggedIn;
        state.theme = initialState.theme;
        state.errors = initialState.errors;
      })
      .addCase(getMe.rejected, (state) => {
        state.isLoggedIn = false;
        state.sessionChecked = true;
        state.status = 'idle';
        state.errors = initialState.errors;
      });

    builder
      .addMatcher(
        isAnyOf(
          signup.fulfilled,
          updateEmail.fulfilled,
          resendToken.fulfilled,
          passwordForget.fulfilled,
          passwordReset.fulfilled,
        ),
        (state, action) => {
          state.status = 'succeeded';
          state.currentEmail = action.payload;
          state.isLoggedIn = false;
          state.errors = initialState.errors;
        },
      )
      .addMatcher(
        isAnyOf(
          signup.pending,
          resendToken.pending,
          login.pending,
          confirmEmail.pending,
          updateAvatar.pending,
          updateUsername.pending,
          updateUserData.pending,
          updateEmail.pending,
          updatePassword.pending,
          passwordForget.pending,
          passwordReset.pending,
          logout.pending,
          initiateOAuth.pending,
          handleOAuthCallback.pending,
          linkOAuthAccount.pending,
          unlinkOAuthAccount.pending,
        ),
        (state) => {
          state.status = 'loading';
          state.errors = initialState.errors;
        },
      )
      .addMatcher(
        isAnyOf(
          login.fulfilled,
          confirmEmail.fulfilled,
          updateAvatar.fulfilled,
          updateUsername.fulfilled,
          updateUserData.fulfilled,
          updatePassword.fulfilled,
          getMe.fulfilled,
          handleOAuthCallback.fulfilled,
          linkOAuthAccount.fulfilled,
          unlinkOAuthAccount.fulfilled,
        ),
        (state, action) => {
          state.status = 'succeeded';
          state.user = action.payload.user;
          state.isLoggedIn = true;
          state.sessionChecked = true;
          state.theme = action.payload.theme;
          localStorage.setItem('theme', action.payload.theme);
          state.errors = initialState.errors;

          state.isOAuth =
            !!action.payload.user.providerId &&
            !!action.payload.user.authProvider;
        },
      )
      .addMatcher(
        isAnyOf(
          signup.rejected,
          resendToken.rejected,
          login.rejected,
          confirmEmail.rejected,
          updateAvatar.rejected,
          updateUsername.rejected,
          updateUserData.rejected,
          updateEmail.rejected,
          updatePassword.rejected,
          passwordForget.rejected,
          passwordReset.rejected,
          logout.rejected,
          initiateOAuth.rejected,
          handleOAuthCallback.rejected,
          linkOAuthAccount.rejected,
          unlinkOAuthAccount.rejected,
        ),
        (state, action) => {
          state.status = 'failed';

          const error = action.payload as string;

          switch (action.type) {
            case 'user/login/rejected':
              state.errors.loginError = error;
              break;
            case 'user/signup/rejected':
              state.errors.signupError = error;
              break;
            case 'user/update-username/rejected':
              state.errors.usernameError = error;
              break;
            case 'user/update-email/rejected':
              state.errors.emailFormError = error;
              break;
            case 'user/update-password/rejected':
              state.errors.passwordFormError = error;
              break;
            case 'user/password-forget/rejected':
              state.errors.passwordForgetError = error;
              break;
            case 'user/password-reset/rejected':
              state.errors.passwordResetError = error;
              break;
            default:
              state.errors.generalError = error;
          }
        },
      );
  },
});

const user = (state: RootState) => state.user.user;
const authStatus = (state: RootState) => state.user.status;
const authError = (state: RootState) => state.user.errors;
const isLoggedIn = (state: RootState) => state.user.isLoggedIn;
const isSessionChecked = (state: RootState) => state.user.sessionChecked;
const theme = (state: RootState) => state.user.theme;
const isOAuth = (state: RootState) => state.user.isOAuth;

export {
  user,
  authError,
  authStatus,
  isLoggedIn,
  isSessionChecked,
  theme,
  isOAuth,
};
export const { themeToggleByGuest } = authSlice.actions;
export default authSlice.reducer;
