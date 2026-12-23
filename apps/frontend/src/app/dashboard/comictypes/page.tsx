import ComictypesManager from '@/features/comictype/components/ComictypesManager';
import { Suspense } from 'react';

const DashboardComictypesPage = () => (
  <Suspense>
    <ComictypesManager />
  </Suspense>
);

export default DashboardComictypesPage;
