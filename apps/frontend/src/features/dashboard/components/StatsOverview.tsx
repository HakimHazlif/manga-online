'use client';

import Skeleton from '@/components/ui/loading/Skeleton';
import { formatMangaStat } from '@/features/manga/utils/formatMangaStat';
import {
  LuBookmark,
  LuBookOpen,
  LuEye,
  LuFiles,
  LuHeart,
  LuImages,
  LuMessageCircle,
  LuStar,
  LuUsers,
} from 'react-icons/lu';
import PanelMessage from './PanelMessage';
import StatCard from './StatCard';
import { useDashboardStats } from '../hooks/useDashboardStats';
import { formatFullNumber } from '@/lib/number.helpers';

const StatsOverview = () => {
  const { data, isLoading, isError, refetch, isAllowed } = useDashboardStats();

  if (!isAllowed) return null;

  if (isLoading)
    return (
      <div
        className="grid gap-3 xs:grid-cols-2 sm:gap-4 xl:grid-cols-4"
        role="status"
        aria-label="جار تحميل الإحصائيات"
      >
        {[0, 1, 2, 3].map((card) => (
          <Skeleton
            key={card}
            width="w-full"
            height="h-32"
            rounded="rounded-2xl"
            className="opacity-40 motion-reduce:animate-none"
          />
        ))}
      </div>
    );

  if (isError || !data)
    return (
      <PanelMessage message="تعذر تحميل الإحصائيات" onRetry={() => refetch()} />
    );

  const contentStats = [
    { label: 'المانجا', stat: data.manga, Icon: LuBookOpen },
    { label: 'الفصول', stat: data.chapters, Icon: LuFiles },
    { label: 'الصفحات', stat: data.pages, Icon: LuImages },
    { label: 'المستخدمون', stat: data.users, Icon: LuUsers },
  ];

  const engagementStats = [
    { label: 'المشاهدات', value: data.views, Icon: LuEye },
    { label: 'التعليقات', value: data.comments, Icon: LuMessageCircle },
    { label: 'المفضلة', value: data.favorites, Icon: LuHeart },
    { label: 'العلامات المرجعية', value: data.bookmarks, Icon: LuBookmark },
  ];

  return (
    <section aria-label="إحصائيات الموقع" className="space-y-3 sm:space-y-4">
      <ul className="grid gap-3 xs:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {contentStats.map((item) => (
          <StatCard key={item.label} {...item} />
        ))}
      </ul>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-color-6/20 bg-color-6/20 shadow-md sm:grid-cols-6 xl:grid-cols-5">
        {engagementStats.map(({ label, value, Icon }) => (
          <div
            key={label}
            className="bg-surface-1 p-4 sm:col-span-2 xl:col-span-1"
          >
            <dt className="flex items-center gap-2 text-sm text-color-4">
              <Icon size={16} aria-hidden="true" />
              {label}
            </dt>
            <dd
              className="mt-1 text-2xl font-bold"
              title={formatFullNumber(value)}
            >
              <bdi>{formatMangaStat(value)}</bdi>
            </dd>
          </div>
        ))}

        <div className="col-span-2 bg-surface-1 p-4 sm:col-span-4 xl:col-span-1">
          <dt className="flex items-center gap-2 text-sm text-color-4">
            <LuStar size={16} aria-hidden="true" />
            متوسط التقييم
          </dt>
          <dd className="mt-1 flex flex-wrap items-baseline gap-2">
            <bdi className="text-2xl font-bold">
              {data.rating.average.toFixed(1)}
            </bdi>
            <span className="text-sm text-color-4">
              ({formatFullNumber(data.rating.count)} تقييم)
            </span>
          </dd>
        </div>
      </dl>
    </section>
  );
};

export default StatsOverview;
