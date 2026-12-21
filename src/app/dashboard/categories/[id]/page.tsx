import CategoryDetailsManager from '@/features/category/components/CategoryDetailsManager';
import { Suspense } from 'react';

const DashboardCategoryDetailsPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;

  return (
    <Suspense>
      <CategoryDetailsManager categoryId={id} />
    </Suspense>
  );
};

export default DashboardCategoryDetailsPage;
