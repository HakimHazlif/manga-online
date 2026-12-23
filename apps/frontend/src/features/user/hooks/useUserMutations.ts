import { DASHBOARD_QUERY_KEY } from '@/features/dashboard/utils/queryKeys';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { UserStatus } from '../enums/user.enum';
import { UserApiService } from '../services/user.api.service';
import { MANAGED_USERS_QUERY_KEY } from './useManagedUsers';

const toastError = (fallback: string) => (error: Error) =>
  toast.error(error.message || fallback);

export const useUserMutations = () => {
  const queryClient = useQueryClient();

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: [MANAGED_USERS_QUERY_KEY] });
    queryClient.invalidateQueries({ queryKey: [DASHBOARD_QUERY_KEY] });
  };

  const changeStatus = useMutation({
    mutationFn: (args: { id: string; status: UserStatus }) =>
      UserApiService.updateStatus(args),
    onSuccess: () => {
      refresh();
      toast.success('تم تغيير حالة المستخدم بنجاح');
    },
    onError: toastError('فشل تغيير حالة المستخدم'),
  });

  const remove = useMutation({
    mutationFn: (id: string) => UserApiService.deleteCompletely(id),
    onSuccess: () => {
      refresh();
      toast.success('تم حذف المستخدم نهائياً');
    },
    onError: toastError('فشل حذف المستخدم'),
  });

  return { changeStatus, remove };
};
