'use client';

import { goToSettingsRoute } from '@/config/route';
import { useAppSelector } from '@/hooks/globalState.hook';
import { user } from '@/store/slices/user.slice';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dispatch, SetStateAction } from 'react';

const SettingsSidbar = ({
  isMobileMenuOpen,
  setIsMobileMenuOpen,
}: {
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: Dispatch<SetStateAction<boolean>>;
}) => {
  const pathname = usePathname().split('/');
  const lastPath = pathname[pathname.length - 1];

  const { username } = useAppSelector(user);

  const navItems = [
    {
      id: 'profile',
      link: goToSettingsRoute(username, 'profile'),
      label: 'الملف الشخصي',
    },
    {
      id: `account`,
      link: goToSettingsRoute(username, 'account'),
      label: 'الحساب',
    },
  ];

  return (
    <aside
      className={`w-70 pt-8 top-0 h-screen overflow-y-auto border-l border-l-surface-2/80 transition-all duration-300 md:right-0 fixed md:relative z-1000 bg-surface-1 ${
        isMobileMenuOpen ? 'right-0' : '-right-70 lg:right-0'
      }`}
    >
      <div className="px-6 pb-6 border-b border-surface-2">
        <h2 className="text-lg font-bold m-0 text-color-1">الإعدادات</h2>
      </div>

      <nav className="py-4 flex flex-col gap-1">
        {navItems.map((item) => (
          <Link
            key={item.id}
            href={item.link}
            className={`flex items-center gap-3 px-6 py-3.5 no-underline transition-all border-r-[3px]  ${
              lastPath === item.id
                ? 'font-semibold border-r-primary-500 bg-surface-2 text-primary-500'
                : 'border-r-transparent transparent text-color-2 hover:bg-surface-hover hover:text-color-1'
            }`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default SettingsSidbar;
