import { API_BASE } from '@/config/api';
import { Responser } from '@/lib/api/fetcher';
import { UserResponse } from '@/features/user/utils/userResponse.class';
import { BioFormData } from '@/features/user/schemas/bioSchema';
import { UserData } from '@/features/user/types/user';
import { ThemeStatus, UserStatus } from '@/features/user/enums/user.enum';
import { createAsyncThunk } from '@reduxjs/toolkit';
import { ClientResponser } from '@/lib/api/clientResponse';
import { USER_APIS } from '../apis/user.api';
import { ManagedUser, ManagedUsersQuery } from '../types/userManagement';

const URL_API = `${API_BASE}/users`;

interface UpdateUserData {
  // username?: string;
  bio?: string;
  theme?: ThemeStatus;
  notify?: number;
}

export class UserApiService {
  static getMe = createAsyncThunk(
    'user/get-user',
    async (_, { rejectWithValue }) => {
      const defaultErrorMsg = 'فشل الحصول على بيانات المستخدم';

      try {
        const fetcher = new Responser();
        const options: RequestInit = {
          method: 'GET',
          credentials: 'include',
        };
        const result = await fetcher.fetchOne<UserData>(`${URL_API}/me`, {
          options,
          defaultErrorMsg,
        });

        return new UserResponse(result).toPlainObject();
      } catch (err) {
        return rejectWithValue((err as Error)?.message || defaultErrorMsg);
      }
    },
  );

  static updateAvatar = createAsyncThunk(
    'user/update-avatar',
    async (avatar: File, { rejectWithValue }) => {
      const defaultErrorMsg = 'فشل تحديث صورة المستخدم';

      try {
        if (!avatar) return rejectWithValue('لم تقم برفع أي صورة بعد');

        const fetcher = new Responser();

        const formData = new FormData();
        formData.append('avatar', avatar);

        const options: RequestInit = {
          method: 'PATCH',
          body: formData,
          credentials: 'include',
        };

        const result = await fetcher.fetchOne<UserData>(
          `${URL_API}/me/update`,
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

  static updateUserData = createAsyncThunk(
    'user/update-user',
    async (updatedUser: UpdateUserData & BioFormData, { rejectWithValue }) => {
      const defaultErrorMsg = 'فشل تحديث بيانات الحساب';

      try {
        if (Object.values(updatedUser).length < 0)
          return rejectWithValue('لم تمرر أي بيانات لتحديثها بعد');

        const fetcher = new Responser();
        const options: RequestInit = {
          method: 'PATCH',
          body: JSON.stringify(updatedUser),
          credentials: 'include',
        };

        const result = await fetcher.fetchOne<UserData>(
          `${URL_API}/me/update`,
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
  // Dashboard management requests

  static getManaged(query: ManagedUsersQuery) {
    const { url, options } = USER_APIS.getManaged;

    return new ClientResponser().fetchMany<ManagedUser>(url(query), {
      options,
      defaultErrorMsg: 'فشل الحصول على المستخدمين',
    });
  }

  static updateStatus({ id, status }: { id: string; status: UserStatus }) {
    const { url, options } = USER_APIS.updateStatus;

    return new ClientResponser().fetchOne<ManagedUser>(url(id), {
      options: options(status),
      defaultErrorMsg: 'فشل تغيير حالة المستخدم',
    });
  }

  static deleteCompletely(id: string) {
    const { url, options } = USER_APIS.deleteCompletely;

    return new ClientResponser().fetchOne<object>(url(id), {
      options,
      defaultErrorMsg: 'فشل حذف المستخدم',
    });
  }
}
