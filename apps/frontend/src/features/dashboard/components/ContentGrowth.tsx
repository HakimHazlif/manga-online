'use client';

import { LuChartColumn } from 'react-icons/lu';
import { formatMonth } from '@/lib/date.helpers';
import { useContentGrowth } from '../hooks/useContentGrowth';
import DashboardPanel from './dashboardPanel';
import { formatFullNumber } from '@/lib/number.helpers';
import MonthlyBarChart from './MonthlyBarChart';

const SERIES = [
  { key: 'manga', title: 'مانجا جديدة' },
  { key: 'chapters', title: 'فصول جديدة' },
  { key: 'users', title: 'مستخدمون جدد' },
] as const;

const ContentGrowth = ({ className }: { className?: string }) => {
  const {
    data = [],
    isLoading,
    isError,
    refetch,
    isAllowed,
  } = useContentGrowth();

  if (!isAllowed) return null;

  return (
    <DashboardPanel
      title="النمو الشهري"
      description="الإضافات خلال آخر 6 أشهر، ولكل رسم مقياسه الخاص"
      Icon={LuChartColumn}
      isLoading={isLoading}
      isError={isError}
      isEmpty={data.length === 0}
      onRetry={() => refetch()}
      className={className}
    >
      <div className="grid gap-3 md:grid-cols-3">
        {SERIES.map(({ key, title }) => (
          <MonthlyBarChart
            key={key}
            title={title}
            points={data.map((entry) => ({
              key: entry.month,
              label: entry.month,
              // label: formatMonth(entry.month),
              value: entry[key],
            }))}
          />
        ))}
      </div>

      <details className="mt-3">
        <summary className="w-fit cursor-pointer text-sm text-color-3">
          عرض البيانات كجدول
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead>
              <tr className="border-b border-color-6/40">
                <th scope="col" className="p-2 text-start">
                  الشهر
                </th>
                {SERIES.map(({ key, title }) => (
                  <th key={key} scope="col" className="p-2 text-start">
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((entry) => (
                <tr key={entry.month} className="border-b border-color-6/20">
                  <th scope="row" className="p-2 text-start font-normal">
                    {/* {formatMonth(entry.month)} */}
                    {entry.month}
                  </th>
                  {SERIES.map(({ key }) => (
                    <td key={key} className="p-2">
                      {formatFullNumber(entry[key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </DashboardPanel>
  );
};

export default ContentGrowth;
