'use client';

import DashboardGuard from '@/components/layout/protected/DashboardGuard';
import Heading from '@/components/ui/headings/Heading';
import Page from '@/components/ui/containers/Page';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';
import {
  DashboardProvider,
  useDashboard,
} from '@/context/dashboardProvider.context';
import { LuArrowRight, LuShieldCheck } from 'react-icons/lu';

const NAV_ITEM =
  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-base whitespace-nowrap';

const DashboardLayoutContent = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const { allowedPages } = useDashboard();

  return (
    <DashboardGuard>
      <Page className="px-2 py-4 text-color-1 sm:px-4 sm:py-6 md:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-4 sm:gap-5 lg:flex-row lg:items-start">
          <aside className="w-full min-w-0 shrink-0 overflow-hidden rounded-2xl border border-color-6/20 bg-surface-1 shadow-lg lg:sticky lg:top-6 lg:w-64">
            <div className="flex items-center gap-3 border-b border-color-6/20 bg-linear-to-bl from-primary-500/20 to-transparent p-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-500 text-white shadow-md">
                <LuShieldCheck size={22} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm text-color-4">إدارة الموقع</p>
                <Heading.SecondLevel className="" fontSize="text-xl">
                  لوحة التحكم
                </Heading.SecondLevel>
              </div>
            </div>

            <nav aria-label="قائمة لوحة التحكم" className="p-2 lg:p-3">
              <ul className="scrollbar-custom-1 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:pb-0">
                {allowedPages.map(({ label, href, Icon, available }) => {
                  const active = pathname === href;

                  return (
                    <li key={href} className="shrink-0 lg:w-full">
                      {available ? (
                        <Link
                          href={href}
                          aria-current={active ? 'page' : undefined}
                          className={`${NAV_ITEM} transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-300 ${active ? 'bg-primary-500 font-bold text-white shadow-md' : 'text-color-2 hover:bg-surface-hover'}`}
                        >
                          <Icon size={19} aria-hidden="true" />
                          {label}
                        </Link>
                      ) : (
                        <span
                          className={`${NAV_ITEM} cursor-not-allowed text-color-4`}
                          aria-disabled="true"
                        >
                          <Icon size={19} aria-hidden="true" />
                          {label}
                          <span className="ms-auto rounded-full border border-color-6/40 px-2 text-xs">
                            قريباً
                          </span>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="border-t border-color-6/20 p-2 lg:p-3">
              <Link
                href="/"
                className={`${NAV_ITEM} text-color-3 transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-300`}
              >
                <LuArrowRight size={19} aria-hidden="true" />
                العودة إلى الموقع
              </Link>
            </div>
          </aside>

          <section className="min-h-[60vh] min-w-0 flex-1">{children}</section>
        </div>
      </Page>
    </DashboardGuard>
  );
};

const DashboardLayout = ({ children }: { children: ReactNode }) => (
  <DashboardProvider>
    <DashboardLayoutContent>{children}</DashboardLayoutContent>
  </DashboardProvider>
);

export default DashboardLayout;
