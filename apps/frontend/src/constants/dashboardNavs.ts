import { IconType } from 'react-icons';
import {
  LuBookOpen,
  LuFlame,
  LuLayoutDashboard,
  LuShapes,
  LuTags,
  LuUsers,
} from 'react-icons/lu';
import { MdOutlineMenuBook } from 'react-icons/md';

export type DashboardPage = {
  label: string;
  href: string;
  Icon: IconType;
  available: boolean;
  permission: string;
};

export const dashboardNavs: DashboardPage[] = [
  {
    label: 'نظرة عامة',
    href: '/dashboard',
    Icon: LuLayoutDashboard,
    available: true,
    permission: 'view_dashboard',
  },
  {
    label: 'المانجا',
    href: '/dashboard/manga',
    Icon: LuBookOpen,
    available: true,
    permission: 'manage_manga',
  },
  {
    label: 'المانجا الساخنة',
    href: '/dashboard/hot-manga',
    Icon: LuFlame,
    available: true,
    permission: 'manage_hot_manga',
  },
  {
    label: 'الفصول',
    href: '/dashboard/chapters',
    Icon: MdOutlineMenuBook,
    available: true,
    permission: 'manage_chapters',
  },
  {
    label: 'التصنيفات',
    href: '/dashboard/categories',
    Icon: LuTags,
    available: true,
    permission: 'manage_categories',
  },
  {
    label: 'أنواع المانجا',
    href: '/dashboard/comictypes',
    Icon: LuShapes,
    available: true,
    permission: 'manage_comictypes',
  },
  {
    label: 'المستخدمون',
    href: '/dashboard/users',
    Icon: LuUsers,
    available: false,
    permission: 'manage_users',
  },
];

/**
 * Pages below a dashboard page that ask for their own permission: the one of
 * the page above does not open them, and they do not need it.
 */
export const dashboardDetailPages = [
  {
    href: '/dashboard/categories',
    permission: 'manage_category_list',
  },
] as const;
