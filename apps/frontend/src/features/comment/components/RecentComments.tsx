'use client';

import Avatar from '@/components/ui/images/Avatar';
import { getDateAgoFormat } from '@/lib/date.helpers';
import { LuMessagesSquare } from 'react-icons/lu';
import { useRecentComments } from '../hooks/useRecentComments';
import { RecentComment } from '../types/recentComments';
import DashboardPanel from '@/features/dashboard/components/dashboardPanel';

const SOURCE_LABELS: Record<RecentComment['source'], string> = {
  manga: 'مانجا',
  chapter: 'فصل',
  post: 'منشور',
};

const RecentComments = ({ className }: { className?: string }) => {
  const {
    data = [],
    isLoading,
    isError,
    refetch,
    isAllowed,
  } = useRecentComments();

  if (!isAllowed) return null;

  return (
    <DashboardPanel
      title="أحدث التعليقات"
      Icon={LuMessagesSquare}
      isLoading={isLoading}
      isError={isError}
      isEmpty={data.length === 0}
      onRetry={() => refetch()}
      className={className}
    >
      <ul className="divide-y divide-color-6/20">
        {data.map(({ id, content, createdAt, source, user }) => (
          <li key={id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
            <Avatar.MemberAvatar
              user={user}
              size={2.5}
              className="h-fit shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <bdi className="font-bold">{user.username}</bdi>
                <span className="rounded-full bg-color-6/20 px-2 py-0.5 text-xs">
                  {SOURCE_LABELS[source]}
                </span>
                <span className="ms-auto text-xs text-color-4">
                  منذ {getDateAgoFormat(createdAt)}
                </span>
              </div>
              <p
                className="mt-1 line-clamp-2 wrap-break-word text-color-3"
                dir="auto"
              >
                {content}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </DashboardPanel>
  );
};

export default RecentComments;
