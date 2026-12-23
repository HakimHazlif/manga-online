import UsersManager from '@/features/user/components/UsersManager';
import { Suspense } from 'react';

const DashboardUsersPage = () => (
  <Suspense>
    <UsersManager />
  </Suspense>
);

export default DashboardUsersPage;
