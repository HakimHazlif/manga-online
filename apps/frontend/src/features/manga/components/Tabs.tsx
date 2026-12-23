'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type MangaTab = { id: string; label: string };

export const tabs: MangaTab[] = [
  { id: 'chapters', label: 'الفصول' },
  { id: 'comments', label: 'التعليقات' },
  { id: 'similar', label: 'مماثلة' },
];

const Tabs = () => {
  const pathArr = usePathname().split('/');
  const activeTab = pathArr[pathArr.length - 1];

  return (
    <nav className="mb-8">
      <ul
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))`,
        }}
      >
        {tabs.map((tab) => (
          <Link key={tab.id} href={`./${tab.id}`} data-testid="tab-button">
            <li
              className={`pb-3 font-medium transition-colors duration-300 cursor-pointer w-full flex items-center justify-center  border-b-2 ${
                activeTab === tab.id
                  ? 'border-primary-400 text-primary-400'
                  : 'border-color-4 text-color-3 hover:text-color-1 hover:border-color-1'
              }`}
            >
              {tab.label}
            </li>
          </Link>
        ))}
      </ul>
    </nav>
  );
};

export default Tabs;
