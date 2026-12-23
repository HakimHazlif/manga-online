'use client';

import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import SolidButton from './SolidButton';
import { authStatus } from '@/store/slices/user.slice';
import Spinner from '../loading/Spinner';
import { AuthApiService } from '@/features/auth/services/auth.api.service';

const LogoutButton = () => {
  const dispatch = useAppDispatch();
  const status = useAppSelector(authStatus);

  return (
    <SolidButton
      onClick={() => dispatch(AuthApiService.logout())}
      className="w-full flex justify-center"
    >
      {status === 'loading' ? (
        <Spinner size={20} color="text-white" />
      ) : (
        'تسجيل الخروج'
      )}
    </SolidButton>
  );
};

export default LogoutButton;
