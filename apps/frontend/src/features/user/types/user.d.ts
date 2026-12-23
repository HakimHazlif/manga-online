import { Theme, OAuthProviders } from '@manga-online/contracts';

export type MemeberUser = {
  id: string;
  username: string;
  avatar: string | null;
  providerId?: string | null;
};

export type User = {
  authProvider?: OAuthProviders;
  email: string;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
  lastLogin: string;
} & MemeberUser;

export type UserData = User & { theme: Theme };
