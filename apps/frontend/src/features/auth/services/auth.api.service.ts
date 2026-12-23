import { LoginFormData } from '@/features/auth/schemas/login.schema';
import { SignupFormData } from '@/app/signup/_schema/signup.schema';
import { Responser } from '@/lib/api/fetcher';
import { UserResponse } from '@/features/user/utils/userResponse.class';
import { PasswordForgetData } from '@/features/auth/schemas/emailOrUsernameSchema.';
import { EmailFormData } from '@/features/auth/schemas/emailSchema';
import { PasswordFormData } from '@/features/auth/schemas/passwordsSchema';
import { UpdateUsernameFormData } from '@/features/auth/schemas/updateUsername.schema';
import { UserData } from '@/features/user/types/user';
import { createAsyncThunk } from '@reduxjs/toolkit';
import { ResendTokenBody } from '../types/ResendTokenBody';
import { ConfirmEmailArgs } from '../types/confirmEmail';
import { PasswordResetArgs } from '../types/passwordResetArgs';
import { AUTH_API } from '../apis/auth.apis';

export class AuthApiService {
  static signup = createAsyncThunk(
    'user/signup',
    async (body: SignupFormData, { rejectWithValue }) => {
      const defaultErrorMsg = 'فشل إنشاء حساب';

      try {
        const result = await this.authRequest({
          url: AUTH_API.signup.url,
          options: AUTH_API.signup.options(body),
          defaultErrorMsg,
        });

        return result.email;
      } catch (err) {
        return rejectWithValue((err as Error)?.message || defaultErrorMsg);
      }
    },
  );

  static resendToken = createAsyncThunk(
    'user/resend-token',
    async (body: ResendTokenBody, { rejectWithValue }) => {
      const defaultErrorMsg = 'فشل إرسال المعرّف';
      try {
        const result = await this.authRequest({
          url: AUTH_API.resendToken.url,
          options: AUTH_API.resendToken.options(body),
          defaultErrorMsg,
        });

        return result.email;
      } catch (err) {
        return rejectWithValue((err as Error)?.message || defaultErrorMsg);
      }
    },
  );

  static confirmEmail = createAsyncThunk(
    'user/confirmEmail',
    async (args: ConfirmEmailArgs, { rejectWithValue }) => {
      const defaultErrorMsg = 'فشل إنشاء حساب';

      try {
        const result = await this.authRequest({
          url: AUTH_API.confirmEmail.url(args),
          options: AUTH_API.confirmEmail.options,
          defaultErrorMsg,
        });

        return new UserResponse(result).toPlainObject();
      } catch (err) {
        return rejectWithValue((err as Error)?.message || 'فشل إنشاء حساب');
      }
    },
  );

  static login = createAsyncThunk(
    'user/login',
    async (body: LoginFormData, { rejectWithValue }) => {
      const defaultErrorMsg = 'فشل تسجيل الدخول';

      try {
        const result = await this.authRequest({
          url: AUTH_API.login.url,
          options: AUTH_API.login.options(body),
          defaultErrorMsg,
        });

        return new UserResponse(result).toPlainObject();
      } catch (err) {
        return rejectWithValue((err as Error)?.message || 'فشل تسجيل الدخول');
      }
    },
  );

  static logout = createAsyncThunk(
    'user/logout',
    async (_, { rejectWithValue }) => {
      const defaultErrorMsg = 'فشل تسجيل الخروج';

      try {
        await this.authRequest({
          url: AUTH_API.logout.url,
          options: AUTH_API.logout.options,
          defaultErrorMsg,
        });

        return;
      } catch (err) {
        return rejectWithValue((err as Error)?.message || defaultErrorMsg);
      }
    },
  );

  static updateUsername = createAsyncThunk(
    'user/update-username',
    async (body: UpdateUsernameFormData, { rejectWithValue }) => {
      const defaultErrorMsg = 'فشل تغيير اسم المستخدم';

      try {
        const result = await this.authRequest({
          url: AUTH_API.updateUsername.url,
          options: AUTH_API.updateUsername.options(body),
          defaultErrorMsg,
        });

        return new UserResponse(result).toPlainObject();
      } catch (err) {
        return rejectWithValue((err as Error)?.message || defaultErrorMsg);
      }
    },
  );

  static updateEmail = createAsyncThunk(
    'user/update-email',
    async (body: EmailFormData, { rejectWithValue }) => {
      const defaultErrorMsg = 'فشل تغيير البريد الالكتروني';

      try {
        const result = await this.authRequest({
          url: AUTH_API.updateEmail.url,
          options: AUTH_API.updateEmail.options(body),
          defaultErrorMsg,
        });

        return result.email;
      } catch (err) {
        return rejectWithValue((err as Error)?.message || defaultErrorMsg);
      }
    },
  );

  static updatePassword = createAsyncThunk(
    'user/update-password',
    async (body: PasswordFormData, { rejectWithValue }) => {
      const defaultErrorMsg = 'فشل تغيير كلمة المرور';

      try {
        const result = await this.authRequest({
          url: AUTH_API.updatePassword.url,
          options: AUTH_API.updatePassword.options(body),
          defaultErrorMsg,
        });

        return new UserResponse(result).toPlainObject();
      } catch (err) {
        return rejectWithValue((err as Error)?.message || defaultErrorMsg);
      }
    },
  );

  static passwordForget = createAsyncThunk(
    'user/password-forget',
    async (body: PasswordForgetData, { rejectWithValue }) => {
      const defaultErrorMsg =
        'فشل التوصل بالبريد الالكتروني. أعد المحاولة رجاء';

      try {
        const result = await this.authRequest({
          url: AUTH_API.passwordForget.url,
          options: AUTH_API.passwordForget.options(body),
          defaultErrorMsg,
        });

        return result.email;
      } catch (err) {
        return rejectWithValue((err as Error)?.message || defaultErrorMsg);
      }
    },
  );

  static passwordReset = createAsyncThunk(
    'user/password-reset',
    async ({ body, token }: PasswordResetArgs, { rejectWithValue }) => {
      const defaultErrorMsg = 'فشل إعادة تعيين كلمة المرور';

      try {
        const result = await this.authRequest({
          url: AUTH_API.passwordReset.url({ token }),
          options: AUTH_API.passwordReset.options(body),
          defaultErrorMsg,
        });

        return result.email;
      } catch (err) {
        return rejectWithValue((err as Error)?.message || defaultErrorMsg);
      }
    },
  );

  private static async authRequest({
    url,
    options,
    defaultErrorMsg,
  }: {
    url: string;
    options: RequestInit;
    defaultErrorMsg: string;
  }): Promise<UserData> {
    const fetcher = new Responser();

    const result = await fetcher.fetchOne<UserData>(url, {
      options,
      defaultErrorMsg,
    });

    return result;
  }
}
