import MyChaptersManager from '@/features/chapter/components/MyChaptersManager';
import { Suspense } from 'react';

const DashboardChaptersPage = () => (
  <Suspense>
    <MyChaptersManager />
  </Suspense>
);

export default DashboardChaptersPage;
