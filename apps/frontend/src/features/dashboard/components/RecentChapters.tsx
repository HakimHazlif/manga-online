'use client';

import { goToChapterPageRoute } from '@/config/route';
import { getDateAgoFormat } from '@/lib/date.helpers';
import Link from 'next/link';
import { LuClock, LuFilePlus2 } from 'react-icons/lu';
import { useRecentChapters } from '../../chapter/hooks/useRecentChapters';
import DashboardPanel from './dashboardPanel';

const RecentChapters = () => {
  const {
    data = [],
    isLoading,
    isError,
    refetch,
    isAllowed,
  } = useRecentChapters();

  if (!isAllowed) return null;

  return (
    <DashboardPanel
      title="أحدث الفصول"
      Icon={LuFilePlus2}
      isLoading={isLoading}
      isError={isError}
      isEmpty={data.length === 0}
      onRetry={() => refetch()}
    >
      <ul className="space-y-1">
        {data.map(({ id, slug, name, number, createdAt, manga }) => (
          <li key={id}>
            <Link
              href={goToChapterPageRoute(manga.slug, slug, '1')}
              className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-primary-400"
            >
              <span className="flex h-10 min-w-12 shrink-0 items-center justify-center rounded-lg bg-primary-500/15 px-2 text-sm font-extrabold text-primary-600 dark:text-primary-200">
                <bdi>#{number}</bdi>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">
                  <bdi>{manga.name}</bdi>
                </span>
                <span className="block truncate text-sm text-color-4">
                  <bdi>{name || `الفصل ${number}`}</bdi>
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-xs text-color-4">
                <LuClock aria-hidden="true" />
                منذ {getDateAgoFormat(createdAt)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </DashboardPanel>
  );
};

export default RecentChapters;
