import MyMangaManager from '@/features/manga/components/MyMangaManager';
import { Suspense } from 'react';

const DashboardMangaPage = () => (
  <Suspense>
    <MyMangaManager />
  </Suspense>
);

export default DashboardMangaPage;
