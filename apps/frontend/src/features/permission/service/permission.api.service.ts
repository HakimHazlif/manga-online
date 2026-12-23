import { API_BASE } from '@/config/api';
import { Responser } from '@/lib/api/fetcher';
import { Permission } from '@manga-online/contracts';

const PERMISSION_API = `${API_BASE}/permissions`;

export class PermissionApiService {
  static getPermissions = async () => {
    const defaultErrorMsg = 'فشل الحصول على صلاحيات المستخدم';

    const fetcher = new Responser();
    const options: RequestInit = {
      method: 'GET',
      credentials: 'include',
    };
    const result = await fetcher.fetchOne<Permission[]>(PERMISSION_API, {
      options,
      defaultErrorMsg,
    });

    return result;
  };
}
