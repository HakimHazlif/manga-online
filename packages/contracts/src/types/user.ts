import type { OAuthProviders, Theme, UserStatus } from '../enums/user'
import type { IsoDateString } from './common'

export type MemberUser = {
  id: string
  username: string
  avatar: string | null
  providerId?: string | null
}

export type User = {
  authProvider?: OAuthProviders
  email: string
  bio: string | null
  createdAt: IsoDateString
  updatedAt: IsoDateString
  lastLogin: IsoDateString
} & MemberUser

export type UserData = User & { theme: Theme }

/** A user row returned by `GET /users`. It never carries secrets. */
export type ManagedUser = {
  id: string
  username: string
  email: string | null
  avatar: string | null
  authProvider: OAuthProviders | null
  roleId: string
  role: { id: string; name: string }
  status: UserStatus
  isVerified: boolean
  createdAt: IsoDateString
  updatedAt: IsoDateString
  lastLogin: IsoDateString
}

export type ManagedUsersQuery = {
  page: number
  /** Matches the username or the email. */
  q?: string
  status?: UserStatus
}
