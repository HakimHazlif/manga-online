import { SignupFormData } from '@/app/signup/_schema/signup.schema';
import { EmailConfirmationTypes } from '@/features/auth/enums/emailConfirmationTypes';
import { PasswordForgetData } from '@/features/auth/schemas/emailOrUsernameSchema.';
import { EmailFormData } from '@/features/auth/schemas/emailSchema';
import { LoginFormData } from '@/features/auth/schemas/login.schema';
import { PasswordFormData } from '@/features/auth/schemas/passwordsSchema';
import { UpdateUsernameFormData } from '@/features/auth/schemas/updateUsername.schema';
import { ConfirmEmailArgs } from '@/features/auth/types/confirmEmail';
import { PasswordResetArgs } from '@/features/auth/types/passwordResetArgs';
import { ResendTokenBody } from '@/features/auth/types/ResendTokenBody';

// TODO: remove URL_API
export const URL_API = process.env.SERVER_API_BASE;
export const API_BASE = process.env.SERVER_API_BASE;

type ServerApis = {
  AUTH: {
    REFRESH: string;
    LOGIN: string;
  };
  MANGA: string;
  CHAPTERS: string;
};

export const SERVER_API: ServerApis = {
  AUTH: {
    REFRESH: `${API_BASE}/auth/refresh`,
    LOGIN: `${API_BASE}/auth/login`,
  },
  MANGA: `${API_BASE}/manga`,
  CHAPTERS: `${API_BASE}/chapters`,
};
