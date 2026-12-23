import CategoriesManager from '@/features/category/components/CategoriesManager';
import { Suspense } from 'react';

const DashboardCategoriesPage = () => (
  <Suspense>
    <CategoriesManager />
  </Suspense>
);

export default DashboardCategoriesPage;
