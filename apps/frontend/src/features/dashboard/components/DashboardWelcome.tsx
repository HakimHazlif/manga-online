'use client';

import Heading from '@/components/ui/headings/Heading';
import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import { LuCalendarDays, LuRefreshCw, LuSparkles } from 'react-icons/lu';
import { DASHBOARD_QUERY_KEY } from '../utils/queryKeys';
import { formatToday } from '@/lib/date.helpers';

const DashboardWelcome = () => {
  const { username } = useAppSelector(user);
  const queryClient = useQueryClient();
  const isRefreshing = useIsFetching({ queryKey: [DASHBOARD_QUERY_KEY] }) > 0;

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: [DASHBOARD_QUERY_KEY] });

  return (
    <header className="relative overflow-hidden rounded-2xl bg-linear-to-l from-primary-800 via-primary-600 to-primary-400 p-5 text-white shadow-lg sm:p-7">
      <LuSparkles
        className="pointer-events-none absolute -bottom-6 left-6 size-36 text-white/10"
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="mb-2 flex items-center gap-2 text-sm text-white/85">
            <LuCalendarDays aria-hidden="true" />
            {formatToday()}
          </p>
          <Heading.FirstLevel
            className="wrap-break-word"
            color="text-white"
            fontSize="text-2xl sm:text-3xl"
          >
            مرحباً بك{username ? `، ${username}` : ''}
          </Heading.FirstLevel>
          <p className="mt-1 max-w-xl text-white/85">
            نظرة سريعة على المحتوى والقراء ونشاط الموقع.
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={isRefreshing}
          className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 font-bold text-primary-700 shadow-md transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-75"
        >
          <LuRefreshCw
            className={isRefreshing ? 'motion-safe:animate-spin' : ''}
            aria-hidden="true"
          />
          تحديث البيانات
        </button>
      </div>
    </header>
  );
};

export default DashboardWelcome;
