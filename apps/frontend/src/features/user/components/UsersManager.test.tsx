import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { Provider } from 'react-redux';
import toast from 'react-hot-toast';
import {
  fakeAdminUser,
  fakeManagedUser,
  fakeUsersPage,
} from '@/__test__/utils/fakeManagedUser';
import { createTestStore } from '@/__test__/utils/testStore';
import { initialState } from '@/store/slices/user.slice';
import { UserApiService } from '../services/user.api.service';
import UsersManager from './UsersManager';
import { USER_PERMISSIONS } from '../constants/userPermissions';
import { USER_STATUS_LABELS } from '../enums/user.enum';
import { UserStatus, ManagedUser } from '@manga-online/contracts';
import { createTestQueryClient } from '@/__test__/utils/createProvidersWrapper';

const mockReplace = jest.fn();
let mockSearchParams = new URLSearchParams();
let mockPermissions = new Set<string>();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => '/dashboard/users',
  useSearchParams: () => mockSearchParams,
}));

jest.mock('@/features/permission/hooks/usePermissions', () => ({
  usePermissions: () => ({
    permissions: mockPermissions,
    isLoading: false,
    isError: false,
  }),
}));

jest.mock('@/components/ui/Pagination', () => ({
  __esModule: true,
  default: ({ totalPages }: { totalPages: number }) => (
    <div data-testid="pagination" data-total={totalPages} />
  ),
}));

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

// The real store builds its reducers from the other thunks of this service,
// so keep them and replace only the three requests of the users page.
jest.mock('../services/user.api.service', () => {
  const actual = jest.requireActual('../services/user.api.service');

  return {
    UserApiService: {
      ...actual.UserApiService,
      getManaged: jest.fn(),
      updateStatus: jest.fn(),
      deleteCompletely: jest.fn(),
    },
  };
});

const getManaged = UserApiService.getManaged as jest.Mock;
const updateStatus = UserApiService.updateStatus as jest.Mock;
const deleteCompletely = UserApiService.deleteCompletely as jest.Mock;

const ME = 'me';
const me = () =>
  fakeManagedUser({ id: ME, username: 'myself', email: 'me@example.com' });
const regular = (overrides: Partial<ManagedUser> = {}) =>
  fakeManagedUser({ id: 'user-1', username: 'reader', ...overrides });
const admin = () => fakeAdminUser({ id: 'admin-1', username: 'boss' });

const ALL = [
  USER_PERMISSIONS.view,
  USER_PERMISSIONS.changeStatus,
  USER_PERMISSIONS.delete,
];

const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
};

const renderManager = () => {
  const store = createTestStore({
    user: { ...initialState.user, id: ME },
  });
  const queryClient = createTestQueryClient();
  const Providers = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </Provider>
  );

  return render(<UsersManager />, { wrapper: Providers });
};

const rowOf = (username: string) =>
  screen.getByRole('rowheader', { name: new RegExp(username) }).closest('tr')!;

const changeButton = (username: string) =>
  within(rowOf(username)).queryByRole('button', {
    name: `تغيير حالة ${username}`,
  });

const deleteButton = (username: string) =>
  within(rowOf(username)).queryByRole('button', {
    name: `حذف ${username} نهائياً`,
  });

const waitForTable = () => screen.findByRole('table');

beforeEach(() => {
  jest.clearAllMocks();
  mockSearchParams = new URLSearchParams();
  mockPermissions = new Set(ALL);
  getManaged.mockResolvedValue(fakeUsersPage([me(), regular(), admin()]));
});

describe('UsersManager: before, while and after the data arrives', () => {
  test('shows a loading placeholder and no table before the first response', async () => {
    const pending = deferred<ReturnType<typeof fakeUsersPage>>();
    getManaged.mockReturnValue(pending.promise);

    renderManager();

    expect(
      screen.getByRole('status', { name: 'جار التحميل' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    await act(async () => pending.resolve(fakeUsersPage([regular()])));
    await waitForTable();
    expect(
      screen.queryByRole('status', { name: 'جار التحميل' }),
    ).not.toBeInTheDocument();
  });

  test('asks for the first page, with no filter, on mount', async () => {
    renderManager();
    await waitForTable();

    expect(getManaged).toHaveBeenCalledTimes(1);
    expect(getManaged).toHaveBeenCalledWith({
      page: 1,
      q: undefined,
      status: undefined,
    });
  });

  test('shows one row per user in a captioned table with its column headers', async () => {
    renderManager();
    const table = await waitForTable();

    expect(within(table).getByText('قائمة المستخدمين')).toBeInTheDocument();
    for (const header of [
      'المستخدم',
      'الدور',
      'الحالة',
      'تاريخ التسجيل',
      'آخر دخول',
    ])
      expect(
        within(table).getByRole('columnheader', { name: header }),
      ).toBeInTheDocument();

    // header row + 3 users
    expect(within(table).getAllByRole('row')).toHaveLength(4);
  });

  test('shows the status of each user', async () => {
    getManaged.mockResolvedValue(
      fakeUsersPage([
        regular({ id: 'a', username: 'alpha', status: UserStatus.active }),
        regular({ id: 'b', username: 'beta', status: UserStatus.banned }),
        regular({ id: 'c', username: 'gamma', status: UserStatus.inactive }),
      ]),
    );
    renderManager();
    await waitForTable();

    expect(
      within(rowOf('alpha')).getByText(USER_STATUS_LABELS[UserStatus.active]),
    ).toBeInTheDocument();
    expect(
      within(rowOf('beta')).getByText(USER_STATUS_LABELS[UserStatus.banned]),
    ).toBeInTheDocument();
    expect(
      within(rowOf('gamma')).getByText(USER_STATUS_LABELS[UserStatus.inactive]),
    ).toBeInTheDocument();
  });

  test('marks the signed-in user row and the protected admin row', async () => {
    renderManager();
    await waitForTable();

    expect(within(rowOf('myself')).getByText(/\(أنت\)/)).toBeInTheDocument();
    expect(within(rowOf('boss')).getByText('حساب محمي')).toBeInTheDocument();
    expect(
      within(rowOf('reader')).queryByText('حساب محمي'),
    ).not.toBeInTheDocument();
  });

  test('shows an error with a retry that loads the data on success', async () => {
    getManaged.mockRejectedValueOnce(new Error('boom'));
    renderManager();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('تعذر تحميل البيانات');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    await userEvent.click(
      within(alert).getByRole('button', { name: /إعادة المحاولة/ }),
    );

    await waitForTable();
    expect(getManaged).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  test('shows an empty message, keeping the filters, when nothing matches', async () => {
    getManaged.mockResolvedValue(fakeUsersPage([]));
    renderManager();

    expect(
      await screen.findByText('لا يوجد مستخدمون مطابقون'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });

  test('shows no pagination for a single page', async () => {
    getManaged.mockResolvedValue(fakeUsersPage([regular()], { pages: 1 }));
    renderManager();
    await waitForTable();

    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });

  test('shows the pagination, in a labelled nav, for several pages', async () => {
    getManaged.mockResolvedValue(fakeUsersPage([regular()], { pages: 3 }));
    renderManager();
    await waitForTable();

    const nav = screen.getByRole('navigation', { name: 'صفحات المستخدمين' });

    expect(within(nav).getByTestId('pagination')).toHaveAttribute(
      'data-total',
      '3',
    );
  });

  test.each([
    ['?page=4', 4],
    ['?page=abc', 1],
    ['?page=0', 1],
    ['', 1],
  ])(
    'reads the page from the address "%s" as page %i',
    async (search, page) => {
      mockSearchParams = new URLSearchParams(search);
      renderManager();
      await waitForTable();

      expect(getManaged).toHaveBeenCalledWith(
        expect.objectContaining({ page }),
      );
    },
  );
});

describe('UsersManager: who may do what (controlled access)', () => {
  test('a viewer sees every row and no action at all', async () => {
    mockPermissions = new Set([USER_PERMISSIONS.view]);
    renderManager();
    await waitForTable();

    expect(
      screen.queryByRole('button', { name: /تغيير حالة/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /حذف/ }),
    ).not.toBeInTheDocument();
  });

  test('while the permissions are not known yet, no action is offered', async () => {
    mockPermissions = new Set();
    renderManager();
    await waitForTable();

    expect(
      screen.queryByRole('button', { name: /تغيير حالة|حذف/ }),
    ).not.toBeInTheDocument();
  });

  test('edit_users alone offers the status change, never the deletion', async () => {
    mockPermissions = new Set([USER_PERMISSIONS.changeStatus]);
    renderManager();
    await waitForTable();

    expect(changeButton('reader')).toBeInTheDocument();
    expect(deleteButton('reader')).not.toBeInTheDocument();
  });

  test('delete_users alone offers the deletion, never the status change', async () => {
    mockPermissions = new Set([USER_PERMISSIONS.delete]);
    renderManager();
    await waitForTable();

    expect(deleteButton('reader')).toBeInTheDocument();
    expect(changeButton('reader')).not.toBeInTheDocument();
  });

  test('with both rights a regular user gets both actions', async () => {
    renderManager();
    await waitForTable();

    expect(changeButton('reader')).toBeInTheDocument();
    expect(deleteButton('reader')).toBeInTheDocument();
  });

  test('an admin row never offers an action, even with every permission', async () => {
    renderManager();
    await waitForTable();

    expect(changeButton('boss')).not.toBeInTheDocument();
    expect(deleteButton('boss')).not.toBeInTheDocument();
  });

  test('the signed-in user row never offers an action, even with every permission', async () => {
    renderManager();
    await waitForTable();

    expect(changeButton('myself')).not.toBeInTheDocument();
    expect(deleteButton('myself')).not.toBeInTheDocument();
  });

  test('rights are decided per row, not for the whole table', async () => {
    renderManager();
    await waitForTable();

    expect(screen.getAllByRole('button', { name: /تغيير حالة/ })).toHaveLength(
      1,
    );
    expect(screen.getAllByRole('button', { name: /حذف/ })).toHaveLength(1);
  });

  test('opens no dialog until an action is chosen', async () => {
    renderManager();
    await waitForTable();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});

describe('UsersManager: filtering', () => {
  afterEach(() => jest.useRealTimers());

  test('waits for the typing to pause, then searches with the trimmed text', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    renderManager();
    await act(async () => {
      await jest.advanceTimersByTimeAsync(0);
    });
    await waitForTable();
    getManaged.mockClear();

    await user.type(screen.getByRole('searchbox'), '  sara ');

    expect(screen.getByRole('searchbox')).toHaveValue('  sara ');
    expect(getManaged).not.toHaveBeenCalled();

    await act(async () => {
      await jest.advanceTimersByTimeAsync(300);
    });

    await waitFor(() =>
      expect(getManaged).toHaveBeenCalledWith({
        page: 1,
        q: 'sara',
        status: undefined,
      }),
    );
    expect(getManaged).toHaveBeenCalledTimes(1);
  });

  test('a search made only of spaces searches nothing new', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    renderManager();
    await act(async () => {
      await jest.advanceTimersByTimeAsync(0);
    });
    await waitForTable();
    getManaged.mockClear();

    await user.type(screen.getByRole('searchbox'), '    ');
    await act(async () => {
      await jest.advanceTimersByTimeAsync(500);
    });

    expect(getManaged).not.toHaveBeenCalled();
  });

  test('filters by status as soon as it is chosen', async () => {
    renderManager();
    await waitForTable();
    getManaged.mockClear();

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'الحالة' }),
      USER_STATUS_LABELS[UserStatus.banned],
    );

    await waitFor(() =>
      expect(getManaged).toHaveBeenCalledWith({
        page: 1,
        q: undefined,
        status: UserStatus.banned,
      }),
    );
  });

  test('shows the filtered result in place of the previous one', async () => {
    renderManager();
    await waitForTable();
    getManaged.mockResolvedValue(
      fakeUsersPage([
        regular({
          id: 'z',
          username: 'zed',
          email: 'zed@example.com',
          status: UserStatus.banned,
        }),
      ]),
    );

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'الحالة' }),
      USER_STATUS_LABELS[UserStatus.banned],
    );

    expect(
      await screen.findByRole('rowheader', { name: /zed/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('rowheader', { name: /reader/ }),
    ).not.toBeInTheDocument();
  });

  test('goes back to the first page when a filter changes on a later page', async () => {
    mockSearchParams = new URLSearchParams('page=3&keep=1');
    renderManager();
    await waitForTable();

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'الحالة' }),
      USER_STATUS_LABELS[UserStatus.banned],
    );

    expect(mockReplace).toHaveBeenCalledWith('/dashboard/users?keep=1');
  });

  test('does not touch the address when it is already on the first page', async () => {
    renderManager();
    await waitForTable();

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'الحالة' }),
      USER_STATUS_LABELS[UserStatus.banned],
    );

    expect(mockReplace).not.toHaveBeenCalled();
  });

  test('uses the bare path when the page was the only parameter', async () => {
    mockSearchParams = new URLSearchParams('page=2');
    renderManager();
    await waitForTable();

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'الحالة' }),
      USER_STATUS_LABELS[UserStatus.inactive],
    );

    expect(mockReplace).toHaveBeenCalledWith('/dashboard/users');
  });
});

describe('UsersManager: changing a status (before, while, after)', () => {
  const openStatusDialog = async (username = 'reader') => {
    await userEvent.click(changeButton(username)!);

    return screen.getByRole('dialog', { name: new RegExp(username) });
  };

  const chooseAndSave = async (status: UserStatus) => {
    await userEvent.click(
      screen.getByRole('radio', {
        name: new RegExp(USER_STATUS_LABELS[status]),
      }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'حفظ' }));
  };

  test('before: opening the dialog changes nothing and sends nothing', async () => {
    renderManager();
    await waitForTable();

    await openStatusDialog();

    expect(updateStatus).not.toHaveBeenCalled();
    expect(getManaged).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  test('before: the dialog starts on the current status of that very user', async () => {
    getManaged.mockResolvedValue(
      fakeUsersPage([regular({ status: UserStatus.banned })]),
    );
    renderManager();
    await waitForTable();

    await openStatusDialog();

    expect(
      screen.getByRole<HTMLInputElement>('radio', {
        name: new RegExp(USER_STATUS_LABELS[UserStatus.banned]),
      }).checked,
    ).toBe(true);
  });

  test('before: cancelling closes the dialog and sends nothing', async () => {
    renderManager();
    await waitForTable();
    await openStatusDialog();

    await userEvent.click(screen.getByRole('button', { name: 'إلغاء' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(updateStatus).not.toHaveBeenCalled();
  });

  test('while: keeps the dialog open with a spinner, and changes nothing yet', async () => {
    const pending = deferred<ManagedUser>();
    updateStatus.mockReturnValue(pending.promise);
    renderManager();
    await waitForTable();
    await openStatusDialog();

    await chooseAndSave(UserStatus.banned);

    expect(updateStatus).toHaveBeenCalledWith({
      id: 'user-1',
      status: UserStatus.banned,
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'loading' })).toBeInTheDocument();
    expect(toast.success).not.toHaveBeenCalled();
    expect(getManaged).toHaveBeenCalledTimes(1);
    expect(
      within(rowOf('reader')).getByText(USER_STATUS_LABELS[UserStatus.active]),
    ).toBeInTheDocument();

    await act(async () =>
      pending.resolve(regular({ status: UserStatus.banned })),
    );
  });

  test('after success: closes the dialog, says so, reloads the list and shows the new status', async () => {
    renderManager();
    await waitForTable();
    updateStatus.mockResolvedValue(regular({ status: UserStatus.banned }));
    getManaged.mockResolvedValue(
      fakeUsersPage([me(), regular({ status: UserStatus.banned }), admin()]),
    );
    await openStatusDialog();

    await chooseAndSave(UserStatus.banned);

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(toast.success).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(getManaged).toHaveBeenCalledTimes(2));
    expect(
      await within(rowOf('reader')).findByText(
        USER_STATUS_LABELS[UserStatus.banned],
      ),
    ).toBeInTheDocument();
  });

  test('after failure: keeps the dialog open, shows the server message, reloads nothing', async () => {
    updateStatus.mockRejectedValue(
      new Error('تغيّر هذا المستخدم أثناء العملية'),
    );
    renderManager();
    await waitForTable();
    await openStatusDialog();

    await chooseAndSave(UserStatus.banned);

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'تغيّر هذا المستخدم أثناء العملية',
      ),
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.queryByRole('status', { name: 'loading' }),
    ).not.toBeInTheDocument();
    expect(toast.success).not.toHaveBeenCalled();
    expect(getManaged).toHaveBeenCalledTimes(1);
    expect(
      within(rowOf('reader')).getByText(USER_STATUS_LABELS[UserStatus.active]),
    ).toBeInTheDocument();
  });

  test('after failure: the same dialog can be saved again, and then closes', async () => {
    updateStatus
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(regular({ status: UserStatus.banned }));
    renderManager();
    await waitForTable();
    await openStatusDialog();
    await chooseAndSave(UserStatus.banned);
    await waitFor(() => expect(toast.error).toHaveBeenCalled());

    await userEvent.click(screen.getByRole('button', { name: 'حفظ' }));

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(updateStatus).toHaveBeenCalledTimes(2);
  });

  test('sends the id of the row that was clicked, among several', async () => {
    getManaged.mockResolvedValue(
      fakeUsersPage([
        regular({ id: 'a', username: 'alpha' }),
        regular({ id: 'b', username: 'beta' }),
      ]),
    );
    updateStatus.mockResolvedValue(regular());
    renderManager();
    await waitForTable();
    await openStatusDialog('beta');

    await chooseAndSave(UserStatus.inactive);

    expect(updateStatus).toHaveBeenCalledWith({
      id: 'b',
      status: UserStatus.inactive,
    });
  });
});

describe('UsersManager: deleting a user (before, while, after)', () => {
  const openDeleteDialog = async (username = 'reader') => {
    await userEvent.click(deleteButton(username)!);

    return screen.getByRole('alertdialog', { name: new RegExp(username) });
  };

  const typeAndDelete = async (typed: string) => {
    await userEvent.type(
      screen.getByLabelText('اكتب اسم المستخدم للتأكيد'),
      typed,
    );
    await userEvent.click(screen.getByRole('button', { name: 'حذف' }));
  };

  test('before: opening the dialog deletes nothing and the delete button is locked', async () => {
    renderManager();
    await waitForTable();

    await openDeleteDialog();

    expect(deleteCompletely).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'حذف' })).toBeDisabled();
  });

  test('before: the name to type is the one of the clicked row, not another', async () => {
    renderManager();
    await waitForTable();
    await openDeleteDialog('reader');

    await userEvent.type(
      screen.getByLabelText('اكتب اسم المستخدم للتأكيد'),
      'myself',
    );

    expect(screen.getByRole('button', { name: 'حذف' })).toBeDisabled();
  });

  test('before: cancelling closes the dialog and deletes nothing', async () => {
    renderManager();
    await waitForTable();
    await openDeleteDialog();

    await userEvent.click(screen.getByRole('button', { name: 'إلغاء' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(deleteCompletely).not.toHaveBeenCalled();
  });

  test('while: keeps the dialog open with a spinner, and the user still listed', async () => {
    const pending = deferred<object>();
    deleteCompletely.mockReturnValue(pending.promise);
    renderManager();
    await waitForTable();
    await openDeleteDialog();

    await typeAndDelete('reader');

    expect(deleteCompletely).toHaveBeenCalledWith('user-1');
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'loading' })).toBeInTheDocument();
    expect(toast.success).not.toHaveBeenCalled();
    expect(rowOf('reader')).toBeInTheDocument();

    await act(async () => pending.resolve({}));
  });

  test('after success: closes the dialog, says so, reloads the list without the user', async () => {
    renderManager();
    await waitForTable();
    deleteCompletely.mockResolvedValue({});
    getManaged.mockResolvedValue(fakeUsersPage([me(), admin()]));
    await openDeleteDialog();

    await typeAndDelete('reader');

    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );
    expect(toast.success).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(
        screen.queryByRole('rowheader', { name: /reader/ }),
      ).not.toBeInTheDocument(),
    );
    expect(getManaged).toHaveBeenCalledTimes(2);
  });

  test('after failure: keeps the dialog open, shows the server message, the user stays', async () => {
    deleteCompletely.mockRejectedValue(new Error('لهذا المستخدم محتوى'));
    renderManager();
    await waitForTable();
    await openDeleteDialog();

    await typeAndDelete('reader');

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('لهذا المستخدم محتوى'),
    );
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(
      screen.queryByRole('status', { name: 'loading' }),
    ).not.toBeInTheDocument();
    expect(toast.success).not.toHaveBeenCalled();
    expect(getManaged).toHaveBeenCalledTimes(1);
    expect(rowOf('reader')).toBeInTheDocument();
  });

  test('sends the id of the row that was clicked, among several', async () => {
    getManaged.mockResolvedValue(
      fakeUsersPage([
        regular({ id: 'a', username: 'alpha' }),
        regular({ id: 'b', username: 'beta' }),
      ]),
    );
    deleteCompletely.mockResolvedValue({});
    renderManager();
    await waitForTable();
    await openDeleteDialog('beta');

    await typeAndDelete('beta');

    expect(deleteCompletely).toHaveBeenCalledTimes(1);
    expect(deleteCompletely).toHaveBeenCalledWith('b');
  });

  test('never has both dialogs open together', async () => {
    renderManager();
    await waitForTable();

    await openDeleteDialog();
    await userEvent.click(screen.getByRole('button', { name: 'إلغاء' }));
    await userEvent.click(changeButton('reader')!);

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
