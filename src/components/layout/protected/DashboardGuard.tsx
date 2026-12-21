'use client';

import { isLoggedIn, isSessionChecked } from '@/store/slices/user.slice';
import { useAppSelector } from '@/hooks/globalState.hook';
import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';
import Spinner from '@/components/ui/loading/Spinner';
import { useDashboard } from '@/context/dashboardProvider.context';
import { dashboardDetailPages, dashboardNavs } from '@/constants/dashboardNavs';
import { usePermissions } from '@/features/permission/hooks/usePermissions';

const DashboardGuard = ({ children }: { children: ReactNode }) => {
  const { allowedPages, setAllowedPages } = useDashboard();
  const { permissions, isLoading, isError } = usePermissions();
  const router = useRouter();
  const pathname = usePathname();
  const isLoggedInState = useAppSelector(isLoggedIn);
  // `status` is shared by every auth request and is `idle` both before and
  // after a failed `getMe`, so it cannot tell a guest from an unchecked session.
  const sessionChecked = useAppSelector(isSessionChecked);
  const [permissionsResolved, setPermissionsResolved] = useState(false);

  useEffect(() => {
    if (isLoading) {
      setPermissionsResolved(false);
      return;
    }

    if (isError) {
      setAllowedPages([]);
    } else {
      setAllowedPages(
        dashboardNavs.filter((nav) => permissions.has(nav.permission)),
      );
    }

    setPermissionsResolved(true);
  }, [isError, isLoading, permissions, setAllowedPages]);

  const detailPage = dashboardDetailPages.find(({ href }) =>
    pathname.startsWith(`${href}/`),
  );

  const isPathAllowed = detailPage
    ? permissions.has(detailPage.permission)
    : allowedPages.some(({ href }) => {
        if (href === '/dashboard') return pathname === href;
        return pathname === href || pathname.startsWith(`${href}/`);
      });

  useEffect(() => {
    if (!sessionChecked) return;

    if (!isLoggedInState) {
      router.replace('/login');
      return;
    }

    if (!isLoading && permissionsResolved && !isPathAllowed) {
      router.replace('/');
    }
  }, [
    isLoggedInState,
    isPathAllowed,
    permissionsResolved,
    router,
    sessionChecked,
    isLoading,
  ]);

  if (
    !sessionChecked ||
    isLoading ||
    !isLoggedInState ||
    !permissionsResolved ||
    !isPathAllowed
  ) {
    return (
      <main
        className="flex min-h-[60vh] items-center justify-center"
        aria-live="polite"
      >
        <Spinner size={40} />
      </main>
    );
  }

  return children;
};

export default DashboardGuard;
