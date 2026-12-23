'use client';

import { useAppSelector } from '@/hooks/globalState.hook';
import { isLoggedIn } from '@/store/slices/user.slice';
import { useRouter } from 'next/navigation';
import { ReactNode, useEffect } from 'react';

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const isLoggedInState = useAppSelector(isLoggedIn);

  useEffect(() => {
    if (!isLoggedInState) router.push('/login');
  }, [isLoggedInState, router]);

  return children;
};

export default ProtectedRoute;
