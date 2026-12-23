'use client';

import { goToDedicatedRouteViaMangaSlug } from '@/config/route';
import { formatMangaStat } from '@/features/manga/utils/formatMangaStat';
import Link from 'next/link';
import { LuEye, LuTrophy } from 'react-icons/lu';
import { useTopManga } from '../hooks/useTopManga';
import DashboardPanel from './dashboardPanel';

const TopManga = () => {
  const { data = [], isLoading, isError, refetch } = useTopManga();

  return (
    <DashboardPanel
      title="الأكثر مشاهدة"
      Icon={LuTrophy}
      isLoading={isLoading}
      isError={isError}
      isEmpty={data.length === 0}
      onRetry={() => refetch()}
    >
      <ol className="space-y-1">
        {data.map(({ id, name, slug, views }, index) => (
          <li key={id}>
            <Link
              href={goToDedicatedRouteViaMangaSlug(slug, 'chapters')}
              className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-primary-400"
            >
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold ${index === 0 ? 'bg-primary-500 text-white' : 'bg-color-6/20'}`}
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 truncate font-semibold">
                <bdi>{name}</bdi>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-sm text-color-4">
                <LuEye aria-hidden="true" />
                <bdi>{formatMangaStat(views ?? 0)}</bdi>
                <span className="sr-only">مشاهدة</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </DashboardPanel>
  );
};

export default TopManga;
