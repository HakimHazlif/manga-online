export const UserStatus = {
  active: 'active',
  inactive: 'inactive',
  banned: 'banned'
} as const
export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus]

export const Theme = {
  dark: 'dark',
  light: 'light'
} as const
export type Theme = (typeof Theme)[keyof typeof Theme]

export const OAuthProviders = {
  GOOGLE: 'google',
  X: 'x'
} as const
export type OAuthProviders =
  (typeof OAuthProviders)[keyof typeof OAuthProviders]
