import MangaDetailsManager from '@/features/manga/components/MangaDetailsManager';
import { Suspense } from 'react';

const DashboardMangaDetailsPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;

  return (
    <Suspense>
      <MangaDetailsManager mangaId={id} />
    </Suspense>
  );
};

export default DashboardMangaDetailsPage;
