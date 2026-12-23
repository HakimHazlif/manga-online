import { OAuthProviders } from '@/features/auth/_oauth/enums/oauthProviders.enum';
import { UserStatus } from '../enums/userStatus.enum';

/** A user row returned by `GET /users`. It never carries secrets. */
export type ManagedUser = {
  id: string;
  username: string;
  email: string | null;
  avatar: string | null;
  authProvider: OAuthProviders | null;
  roleId: string;
  role: { id: string; name: string };
  status: UserStatus;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  lastLogin: string;
};

export type ManagedUsersQuery = {
  page: number;
  /** Matches the username or the email. */
  q?: string;
  status?: UserStatus;
};
