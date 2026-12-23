'use client';

import Avatar from '@/components/ui/images/Avatar';
import { goToDedicatedRouteViaMangaSlug } from '@/config/route';
import { getDateAgoFormat } from '@/lib/date.helpers';
import Link from 'next/link';
import { LuBookOpen, LuMessageCircle, LuNewspaper } from 'react-icons/lu';
import { useRecentPosts } from '../hooks/useRecentPosts';
import DashboardPanel from '@/features/dashboard/components/dashboardPanel';
import { formatFullNumber } from '@/lib/number.helpers';

const RecentPosts = ({ className }: { className?: string }) => {
  const {
    data = [],
    isLoading,
    isError,
    refetch,
    isAllowed,
  } = useRecentPosts();

  if (!isAllowed) return null;

  return (
    <DashboardPanel
      title="أحدث المنشورات"
      Icon={LuNewspaper}
      isLoading={isLoading}
      isError={isError}
      isEmpty={data.length === 0}
      onRetry={() => refetch()}
      className={className}
    >
      <ul className="grid gap-3 md:grid-cols-2">
        {data.map(({ id, title, createdAt, user, manga, commentsCount }) => (
          <li
            key={id}
            className="flex min-w-0 flex-col gap-3 rounded-xl bg-surface-3 p-3"
          >
            <div className="flex items-center gap-3">
              <Avatar.MemberAvatar
                user={user}
                size={2.25}
                className="shrink-0"
              />
              <div className="min-w-0">
                <bdi className="block truncate font-bold">{user.username}</bdi>
                <span className="text-xs text-color-4">
                  منذ {getDateAgoFormat(createdAt)}
                </span>
              </div>
            </div>

            <h3
              className="line-clamp-2 flex-1 font-semibold wrap-break-word"
              dir="auto"
            >
              {title}
            </h3>

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-color-4">
              {manga && (
                <Link
                  href={goToDedicatedRouteViaMangaSlug(manga.slug, 'chapters')}
                  className="flex min-w-0 items-center gap-1.5 rounded transition-colors hover:text-primary-400 focus-visible:outline-2 focus-visible:outline-primary-400"
                >
                  <LuBookOpen className="shrink-0" aria-hidden="true" />
                  <bdi className="truncate">{manga.name}</bdi>
                </Link>
              )}
              <span className="ms-auto flex items-center gap-1.5">
                <LuMessageCircle aria-hidden="true" />
                {formatFullNumber(commentsCount)}
                <span className="sr-only">تعليق</span>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </DashboardPanel>
  );
};

export default RecentPosts;
