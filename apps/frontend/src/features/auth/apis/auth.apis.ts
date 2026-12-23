import { SignupFormData } from '@/app/signup/_schema/signup.schema';
import { API_BASE } from '@/config/api';
import { EndpointRequest } from '@/types/endpointRequest';
import { LoginFormData } from '../schemas/login.schema';
import { ResendTokenBody } from '../types/ResendTokenBody';
import { ConfirmEmailArgs } from '../types/confirmEmail';
import { PasswordForgetData } from '../schemas/emailOrUsernameSchema.';
import { UpdateUsernameFormData } from '../schemas/updateUsername.schema';
import { EmailFormData } from '../schemas/emailSchema';
import { PasswordFormData } from '../schemas/passwordsSchema';

export const AUTH_API = {
  signup: {
    url: `${API_BASE}/auth/signup`,
    options: (body: SignupFormData) => ({
      method: 'POST',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  } satisfies EndpointRequest<never, SignupFormData>,

  login: {
    url: `${API_BASE}/auth/login`,
    options: (body: LoginFormData) => ({
      method: 'POST',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  } satisfies EndpointRequest<never, LoginFormData>,

  refresh: {
    url: `${API_BASE}/auth/refresh`,
    options: {
      method: 'GET',
      credentials: 'include',
    },
  } satisfies EndpointRequest,

  logout: {
    url: `${API_BASE}/auth/logout`,
    options: {
      method: 'GET',
      credentials: 'include',
    },
  } satisfies EndpointRequest,

  resendToken: {
    url: `${API_BASE}/auth/resend-verification`,
    options: (body: ResendTokenBody) => ({
      method: 'POST',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  } satisfies EndpointRequest<never, ResendTokenBody>,

  confirmEmail: {
    url: ({ token, process }: ConfirmEmailArgs) =>
      `${API_BASE}/auth/${process}/${token}`,
    options: {
      method: 'PATCH',
      credentials: 'include',
    },
  } satisfies EndpointRequest<ConfirmEmailArgs>,

  passwordForget: {
    url: `${API_BASE}/auth/password-forget`,
    options: (body: PasswordForgetData) => ({
      method: 'POST',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  } satisfies EndpointRequest<never, PasswordForgetData>,

  passwordReset: {
    url: ({ token }: { token: string }) =>
      `${API_BASE}/auth/password-reset/${token}`,
    options: (body: { password: string }) => ({
      method: 'PATCH',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  } satisfies EndpointRequest<{ token: string }, { password: string }>,

  updateUsername: {
    url: `${API_BASE}/auth/update-username`,
    options: (body: UpdateUsernameFormData) => ({
      method: 'PATCH',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  } satisfies EndpointRequest<never, UpdateUsernameFormData>,

  updateEmail: {
    url: `${API_BASE}/auth/update-email`,
    options: (body: EmailFormData) => ({
      method: 'PATCH',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  } satisfies EndpointRequest<never, EmailFormData>,

  updatePassword: {
    url: `${API_BASE}/auth/update-password`,
    options: (body: PasswordFormData) => ({
      method: 'PATCH',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  } satisfies EndpointRequest<never, PasswordFormData>,
};
