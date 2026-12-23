'use client';

import { LuChartPie } from 'react-icons/lu';
import { useMangaStatuses } from '../hooks/useMangaStatuses';
import DashboardPanel from './dashboardPanel';
import { formatFullNumber } from '@/lib/number.helpers';

const MangaStatusBreakdown = () => {
  const {
    data = [],
    isLoading,
    isError,
    refetch,
    isAllowed,
  } = useMangaStatuses();
  const total = data.reduce((sum, { mangaCount }) => sum + mangaCount, 0);

  if (!isAllowed) return null;

  return (
    <DashboardPanel
      title="حالة المانجا"
      description="توزيع العناوين حسب الحالة"
      Icon={LuChartPie}
      isLoading={isLoading}
      isError={isError}
      isEmpty={total === 0}
      onRetry={() => refetch()}
    >
      <ul className="space-y-4">
        {data.map(({ id, label, mangaCount }) => {
          const share = total ? Math.round((mangaCount / total) * 100) : 0;

          return (
            <li key={id}>
              <div className="mb-1.5 flex justify-between gap-3 text-sm">
                <span className="min-w-0 truncate font-semibold">{label}</span>
                <span className="shrink-0 text-color-4">
                  {formatFullNumber(mangaCount)} · <bdi>{share}%</bdi>
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-color-6/20"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-primary-500 dark:bg-primary-400"
                  style={{ width: `${share}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </DashboardPanel>
  );
};

export default MangaStatusBreakdown;
