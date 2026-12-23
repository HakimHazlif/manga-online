'use client';

import MangaCard from '@/features/manga/components/MangaCard';
import { LuFlame } from 'react-icons/lu';
import { useHotManga } from '../hooks/useHotManga';
import DashboardPanel from '@/features/dashboard/components/dashboardPanel';

const HotManga = () => {
  const { data = [], isLoading, isError, refetch } = useHotManga();

  return (
    <DashboardPanel
      title="المانجا الساخنة"
      description="العناوين المميزة حالياً"
      Icon={LuFlame}
      isLoading={isLoading}
      isError={isError}
      isEmpty={data.length === 0}
      onRetry={() => refetch()}
    >
      <ul className="scrollbar-custom-1 flex snap-x gap-3 overflow-x-auto pb-3 sm:gap-4">
        {data.map((manga) => (
          <li key={manga.id} className="shrink-0 snap-start">
            <MangaCard manga={manga} />
          </li>
        ))}
      </ul>
    </DashboardPanel>
  );
};

export default HotManga;
