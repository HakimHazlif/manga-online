import { act, render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import {
  DashboardProvider,
  useDashboard,
} from '@/context/dashboardProvider.context';
import { usePermissions } from '@/features/permission/hooks/usePermissions';
import { UserApiService } from '@/features/user/services/user.api.service';
import { AuthApiService } from '@/features/auth/services/auth.api.service';
import { createTestStore } from '@/__test__/utils/testStore';
import {
  guestState,
  loggedInState,
} from '@/__test__/utils/createProvidersWrapper';
import { InitialState } from '@/store/slices/user.slice';
import { ThemeStatus } from '@/features/user/enums/user.enum';
import DashboardGuard from './DashboardGuard';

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

type PermissionsState = ReturnType<typeof usePermissions>;

/**
 * The guard depends on the `permissions` identity, so each state is built once
 * and returned on every render, as the memoized real hook does.
 */
const setPermissions = (state: Partial<PermissionsState> = {}) => {
  const value: PermissionsState = {
    permissions: new Set<string>(),
    isLoading: false,
    isError: false,
    ...state,
  };
  jest.mocked(usePermissions).mockReturnValue(value);
};

const grant = (...names: string[]) =>
  setPermissions({ permissions: new Set(names) });

const AllowedPagesProbe = () => {
  const { allowedPages } = useDashboard();
  return (
    <ul aria-label="allowed pages">
      {allowedPages.map(({ href }) => (
        <li key={href}>{href}</li>
      ))}
    </ul>
  );
};

const renderGuard = (initialState: Partial<InitialState>) => {
  const store = createTestStore(initialState);

  const utils = render(
    <Provider store={store}>
      <DashboardProvider>
        <DashboardGuard>
          <p>protected content</p>
        </DashboardGuard>
        <AllowedPagesProbe />
      </DashboardProvider>
    </Provider>,
  );

  return { ...utils, store };
};

const expectBlocked = () => {
  expect(screen.queryByText('protected content')).not.toBeInTheDocument();
  expect(screen.getByRole('status', { name: 'loading' })).toBeInTheDocument();
};

describe('DashboardGuard', () => {
  beforeEach(() => {
    mockPathname = '/dashboard';
    grant('view_dashboard');
  });

  describe('session resolution', () => {
    test('shows a spinner and does not redirect while the session is unchecked', () => {
      renderGuard({});

      expectBlocked();
      expect(mockReplace).not.toHaveBeenCalled();
    });

    test('redirects a guest to /login once the session check fails', () => {
      const { store } = renderGuard({});
      expect(mockReplace).not.toHaveBeenCalled();

      act(() => {
        store.dispatch({ type: UserApiService.getMe.rejected.type });
      });

      expect(mockReplace).toHaveBeenCalledWith('/login');
      expect(mockReplace).not.toHaveBeenCalledWith('/');
      expectBlocked();
    });

    test('redirects a guest whose session was checked before the guard mounted', () => {
      renderGuard(guestState());

      expect(mockReplace).toHaveBeenCalledWith('/login');
      expectBlocked();
    });

    test('redirects a guest whose last auth request failed', () => {
      renderGuard({ ...guestState(), status: 'failed' });

      expect(mockReplace).toHaveBeenCalledWith('/login');
      expectBlocked();
    });

    test('redirects a guest to /login even while permissions report loading', () => {
      setPermissions({ isLoading: true });

      renderGuard(guestState());

      expect(mockReplace).toHaveBeenCalledWith('/login');
      expectBlocked();
    });

    test('lets the user in once the session check succeeds', () => {
      const session = loggedInState();
      const { store } = renderGuard({});

      expectBlocked();

      act(() => {
        store.dispatch({
          type: UserApiService.getMe.fulfilled.type,
          payload: { user: session.user, theme: ThemeStatus.Dark },
        });
      });

      expect(screen.getByText('protected content')).toBeInTheDocument();
      expect(mockReplace).not.toHaveBeenCalled();
    });

    test('keeps the dashboard open while an unrelated auth request runs', () => {
      renderGuard({ ...loggedInState(), status: 'loading' });

      expect(screen.getByText('protected content')).toBeInTheDocument();
      expect(mockReplace).not.toHaveBeenCalled();
    });

    test('locks the dashboard and redirects to /login after logout', () => {
      const { store } = renderGuard(loggedInState());
      expect(screen.getByText('protected content')).toBeInTheDocument();

      act(() => {
        store.dispatch({ type: AuthApiService.logout.fulfilled.type });
      });

      expectBlocked();
      expect(mockReplace).toHaveBeenCalledWith('/login');
    });
  });

  describe('permission resolution', () => {
    test('waits for permissions without redirecting', () => {
      setPermissions({ isLoading: true });

      renderGuard(loggedInState());

      expectBlocked();
      expect(mockReplace).not.toHaveBeenCalled();
    });

    test('renders the content when the user may view the dashboard', () => {
      renderGuard(loggedInState());

      expect(screen.getByText('protected content')).toBeInTheDocument();
      expect(mockReplace).not.toHaveBeenCalled();
    });

    test('redirects home when the user lacks view_dashboard', () => {
      grant('manage_manga');

      renderGuard(loggedInState());

      expectBlocked();
      expect(mockReplace).toHaveBeenCalledWith('/');
    });

    test('redirects home and allows nothing when permissions fail to load', () => {
      setPermissions({
        permissions: new Set(['view_dashboard', 'manage_manga']),
        isError: true,
      });

      renderGuard(loggedInState());

      expectBlocked();
      expect(mockReplace).toHaveBeenCalledWith('/');
      expect(
        within(
          screen.getByRole('list', { name: 'allowed pages' }),
        ).queryAllByRole('listitem'),
      ).toHaveLength(0);
    });

    test('publishes only the pages the user is permitted to see', () => {
      grant('view_dashboard', 'manage_chapters');

      renderGuard(loggedInState());

      const pages = screen
        .getAllByRole('listitem')
        .map((item) => item.textContent);
      expect(pages).toEqual(['/dashboard', '/dashboard/chapters']);
    });
  });

  describe('route access', () => {
    test.each([
      ['/dashboard/manga', 'manage_manga'],
      ['/dashboard/manga/new', 'manage_manga'],
      ['/dashboard/hot-manga', 'manage_hot_manga'],
      ['/dashboard/chapters', 'manage_chapters'],
      ['/dashboard/users', 'manage_users'],
    ])('allows %s with %s', (pathname, permission) => {
      mockPathname = pathname;
      grant(permission);

      renderGuard(loggedInState());

      expect(screen.getByText('protected content')).toBeInTheDocument();
      expect(mockReplace).not.toHaveBeenCalled();
    });

    test('blocks a section the user has no permission for', () => {
      mockPathname = '/dashboard/users';
      grant('view_dashboard', 'manage_manga');

      renderGuard(loggedInState());

      expectBlocked();
      expect(mockReplace).toHaveBeenCalledWith('/');
    });

    test('does not treat view_dashboard as access to unknown sub-routes', () => {
      mockPathname = '/dashboard/settings';
      grant('view_dashboard');

      renderGuard(loggedInState());

      expectBlocked();
      expect(mockReplace).toHaveBeenCalledWith('/');
    });

    test('does not match a sibling route that only shares a prefix', () => {
      mockPathname = '/dashboard/manga-export';
      grant('manage_manga');

      renderGuard(loggedInState());

      expectBlocked();
      expect(mockReplace).toHaveBeenCalledWith('/');
    });
  });
});
