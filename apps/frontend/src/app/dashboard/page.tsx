import RecentComments from '@/features/comment/components/RecentComments';
import ContentGrowth from '@/features/dashboard/components/ContentGrowth';
import DashboardWelcome from '@/features/dashboard/components/DashboardWelcome';
import MangaStatusBreakdown from '@/features/dashboard/components/MangaStatusBreakdown';
import RecentChapters from '@/features/dashboard/components/RecentChapters';
import StatsOverview from '@/features/dashboard/components/StatsOverview';
import TopManga from '@/features/dashboard/components/TopManga';
import HotManga from '@/features/manga/components/HotManga';
import RecentPosts from '@/features/post/components/RecentPosts';

const DashboardPage = () => (
  <div className="space-y-4 sm:space-y-5">
    <DashboardWelcome />
    <StatsOverview />
    <HotManga />
    <ContentGrowth />

    <div className="grid items-start gap-4 sm:gap-5 xl:grid-cols-2">
      <TopManga />
      <MangaStatusBreakdown />
      <RecentChapters />
      <RecentComments />
      <RecentPosts className="xl:col-span-2" />
    </div>
  </div>
);

export default DashboardPage;
