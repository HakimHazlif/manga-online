import { render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { createTestStore } from '@/__test__/utils/testStore';
import {
  guestState,
  loggedInState,
} from '@/__test__/utils/createProvidersWrapper';
import { InitialState } from '@/store/slices/user.slice';
import DashboardLayout from './layout';

const mockReplace = jest.fn();
const mockRouter = { replace: mockReplace };
let mockPathname = '/dashboard';

jest.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
  usePathname: () => mockPathname,
}));

jest.mock('@/features/permission/hooks/usePermissions', () => ({
  usePermissions: jest.fn(),
}));

const grant = (...names: string[]) => {
  const value: ReturnType<typeof usePermissions> = {
    permissions: new Set(names),
    isLoading: false,
    isError: false,
  };
  jest.mocked(usePermissions).mockReturnValue(value);
};

const renderLayout = (initialState: Partial<InitialState> = loggedInState()) =>
  render(
    <Provider store={createTestStore(initialState)}>
      <DashboardLayout>
        <p>page content</p>
      </DashboardLayout>
    </Provider>,
  );

const getNav = () =>
  screen.getByRole('navigation', { name: 'قائمة لوحة التحكم' });

describe('DashboardLayout', () => {
  beforeEach(() => {
    mockPathname = '/dashboard';
  });

  test('renders nothing of the dashboard while the session is unchecked', () => {
    grant('view_dashboard', 'manage_manga');

    renderLayout({});

    expect(
      screen.queryByRole('navigation', { name: 'قائمة لوحة التحكم' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('page content')).not.toBeInTheDocument();
  });

  test('renders nothing of the dashboard for a guest and sends them to /login', () => {
    grant('view_dashboard', 'manage_manga');

    renderLayout(guestState());

    expect(
      screen.queryByRole('navigation', { name: 'قائمة لوحة التحكم' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('page content')).not.toBeInTheDocument();
    expect(mockReplace).toHaveBeenCalledWith('/login');
  });

  test('renders nothing of the dashboard without view_dashboard', () => {
    grant('manage_manga');

    renderLayout();

    expect(
      screen.queryByRole('navigation', { name: 'قائمة لوحة التحكم' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('page content')).not.toBeInTheDocument();
    expect(mockReplace).toHaveBeenCalledWith('/');
  });

  test('renders the heading and the page content for a permitted user', () => {
    grant('view_dashboard');

    renderLayout();

    expect(
      screen.getByRole('heading', { name: 'لوحة التحكم' }),
    ).toBeInTheDocument();
    expect(screen.getByText('page content')).toBeInTheDocument();
  });

  test('lists only the sections the user is permitted to open', () => {
    grant('view_dashboard', 'manage_manga', 'manage_chapters');

    renderLayout();

    const links = within(getNav()).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([
      'نظرة عامة',
      'المانجا',
      'الفصول',
    ]);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/dashboard',
      '/dashboard/manga',
      '/dashboard/chapters',
    ]);
    expect(within(getNav()).queryByText('المستخدمون')).not.toBeInTheDocument();
    expect(
      within(getNav()).queryByText('المانجا الساخنة'),
    ).not.toBeInTheDocument();
  });

  test('marks the current section as the active page', () => {
    mockPathname = '/dashboard/manga';
    grant('view_dashboard', 'manage_manga');

    renderLayout();

    const nav = getNav();
    expect(within(nav).getByRole('link', { name: 'المانجا' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(
      within(nav).getByRole('link', { name: 'نظرة عامة' }),
    ).not.toHaveAttribute('aria-current');
  });

  test('offers a way back to the site', () => {
    grant('view_dashboard');

    renderLayout();

    expect(
      screen.getByRole('link', { name: 'العودة إلى الموقع' }),
    ).toHaveAttribute('href', '/');
  });
});
