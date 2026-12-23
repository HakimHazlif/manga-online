import { CheckEmailProcesses } from '@/features/auth/enums/checkEmailProcesses';
import { EmailConfirmationTypes } from '@/features/auth/enums/emailConfirmationTypes';

export const LOGIN_ROUTE = '/login';
export const SIGNUP_ROUTE = '/signup';
export const EMAIL_VERIFICATION_ROUTE = '/email-verification';
export const PASSWORD_FORGOT = '/password-forget';
export const PASSWORD_RESET = '/password-reset';
export const SUCCEEDED_PASSWORD_RESET = '/password-reset/succeeded';
export const MANGA_LIST = '/manga-list';
export const NEW_CHAPTERS = '/latest-release';
export const LATEST_NEWS = '/latest-news';

export const goToEmailVerificationRoute = (
  process: EmailConfirmationTypes,
  token: string,
): string => `/email-verification/${process}/${token}`;

export const goToConfirmationStateRoute = (
  process: EmailConfirmationTypes,
  state: 'failed' | 'succeeded',
): string => `/email-verification/${process}/${state}`;

export const goToOAuthRuote = (provider: string) =>
  `/oauth2/${provider}/callback`;

export const goToChapterPageRoute = (
  slug: string,
  chapterSlug: string,
  pageNumber: string,
): string => `/manga/${slug}/${chapterSlug}/${pageNumber}`;

export const goToProfileRoute = (username: string) =>
  `/u/${username.slugify()}/profile`;

export const goToSettingsRoute = (
  username: string,
  sub: 'account' | 'profile',
) => `/u/${username.slugify()}/settings/${sub}`;

export const goToPasswordResetRoute = (resetToken: string): string =>
  `/password-reset/${resetToken}`;

export const goToCheckEmailRoute = (process: CheckEmailProcesses) =>
  `/check-email?process=${process}`;

export const goToDedicatedRouteViaMangaSlug = (
  slug: string,
  tab: 'chapters' | 'comments' | 'similar',
): string => `/manga/${slug}/sub/${tab}`;
