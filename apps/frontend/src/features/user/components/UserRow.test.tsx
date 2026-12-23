import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import {
  fakeAdminUser,
  fakeManagedUser,
} from '@/__test__/utils/fakeManagedUser';
import UserRow from './UserRow';
import { USER_STATUS_LABELS } from '../enums/user.enum';
import { UserStatus, ManagedUser } from '@manga-online/contracts';
import { INVALID_DATE_PLACEHOLDER } from '../utils/formatUserDate';

type Props = Partial<Parameters<typeof UserRow>[0]>;

const renderRow = (user: ManagedUser, props: Props = {}) => {
  const onChangeStatus = jest.fn();
  const onDelete = jest.fn();

  render(
    <table>
      <tbody>
        <UserRow
          user={user}
          isSelf={false}
          canChangeStatus={false}
          canDelete={false}
          onChangeStatus={onChangeStatus}
          onDelete={onDelete}
          {...props}
        />
      </tbody>
    </table>,
  );

  return { onChangeStatus, onDelete, row: screen.getByRole('row') };
};

describe('UserRow: how the data is shown', () => {
  test('shows the username as the row header and the email beside it, left-to-right', () => {
    const { row } = renderRow(fakeManagedUser());

    expect(
      within(row).getByRole('rowheader', { name: /reader/ }),
    ).toBeInTheDocument();
    expect(within(row).getByText('reader@example.com')).toHaveAttribute(
      'dir',
      'ltr',
    );
  });

  test('shows the role name', () => {
    renderRow(fakeManagedUser());

    expect(screen.getByText('USER')).toBeInTheDocument();
  });

  test.each(Object.values(UserStatus))('shows the status "%s"', (status) => {
    renderRow(fakeManagedUser({ status }));

    expect(screen.getByText(USER_STATUS_LABELS[status])).toBeInTheDocument();
  });

  test('flags an account whose email is not verified', () => {
    renderRow(fakeManagedUser({ isVerified: false }));

    expect(screen.getByText('غير مفعّل')).toBeInTheDocument();
  });

  test('does not flag a verified account', () => {
    renderRow(fakeManagedUser({ isVerified: true }));

    expect(screen.queryByText('غير مفعّل')).not.toBeInTheDocument();
  });

  test('shows the registration date and the last login date apart', () => {
    renderRow(
      fakeManagedUser({
        createdAt: '2026-03-15T12:00:00.000Z',
        lastLogin: '2026-04-20T12:00:00.000Z',
      }),
    );
    const cells = screen.getAllByRole('cell');

    expect(cells[2]).toHaveTextContent(/15.*2026/);
    expect(cells[3]).toHaveTextContent(/20.*2026/);
  });

  test('shows a placeholder, not "Invalid Date", for a broken date', () => {
    renderRow(fakeManagedUser({ createdAt: 'broken', lastLogin: '' }));

    expect(screen.queryByText(/invalid/i)).not.toBeInTheDocument();
    expect(screen.getAllByText(INVALID_DATE_PLACEHOLDER)).toHaveLength(2);
  });

  test('shows the initial of the user when there is no avatar', () => {
    renderRow(fakeManagedUser({ username: 'reader', avatar: null }));

    expect(screen.getByText('r')).toBeInTheDocument();
  });

  test('marks the signed-in user own row', () => {
    renderRow(fakeManagedUser(), { isSelf: true });

    expect(screen.getByText(/\(أنت\)/)).toBeInTheDocument();
  });

  test('does not mark another user as the signed-in one', () => {
    renderRow(fakeManagedUser(), { isSelf: false });

    expect(screen.queryByText(/\(أنت\)/)).not.toBeInTheDocument();
  });

  test('renders a name that looks like markup as plain text', () => {
    renderRow(fakeManagedUser({ username: '<img src=x onerror=alert(1)>' }));

    expect(document.querySelector('img[src="x"]')).toBeNull();
    expect(
      screen.getAllByText('<img src=x onerror=alert(1)>').length,
    ).toBeGreaterThan(0);
  });
});

describe('UserRow: the actions it offers', () => {
  test('offers no action without a right', () => {
    renderRow(fakeManagedUser());

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  test('offers the status change alone, named after the user', () => {
    renderRow(fakeManagedUser(), { canChangeStatus: true });

    expect(
      screen.getByRole('button', { name: 'تغيير حالة reader' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  test('offers the deletion alone, named after the user', () => {
    renderRow(fakeManagedUser(), { canDelete: true });

    expect(
      screen.getByRole('button', { name: 'حذف reader نهائياً' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  test('offers both when it has both rights', () => {
    renderRow(fakeManagedUser(), { canChangeStatus: true, canDelete: true });

    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  test('calls only the handler of the clicked action', async () => {
    const { onChangeStatus, onDelete } = renderRow(fakeManagedUser(), {
      canChangeStatus: true,
      canDelete: true,
    });

    await userEvent.click(
      screen.getByRole('button', { name: 'تغيير حالة reader' }),
    );

    expect(onChangeStatus).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();

    await userEvent.click(
      screen.getByRole('button', { name: 'حذف reader نهائياً' }),
    );

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onChangeStatus).toHaveBeenCalledTimes(1);
  });

  test('its buttons never submit a surrounding form', () => {
    renderRow(fakeManagedUser(), { canChangeStatus: true, canDelete: true });

    for (const button of screen.getAllByRole('button'))
      expect(button).toHaveAttribute('type', 'button');
  });
});

describe('UserRow: protected rows', () => {
  test('labels an admin as protected and shows its shielded role', () => {
    renderRow(fakeAdminUser());

    expect(screen.getByText('حساب محمي')).toBeInTheDocument();
    expect(screen.getByText('ADMIN')).toBeInTheDocument();
  });

  test('does not label a regular user as protected', () => {
    renderRow(fakeManagedUser());

    expect(screen.queryByText('حساب محمي')).not.toBeInTheDocument();
  });

  // defence in depth: the parent decides the rights, the row still refuses
  test.each(['ADMIN', 'Admin', 'admin'])(
    'offers no action on a "%s" even if the parent grants every right',
    (name) => {
      renderRow(fakeAdminUser({ role: { id: 'r', name }, roleId: 'r' }), {
        canChangeStatus: true,
        canDelete: true,
      });

      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    },
  );

  test('offers no action on the signed-in user own row even if the parent grants every right', () => {
    renderRow(fakeManagedUser(), {
      isSelf: true,
      canChangeStatus: true,
      canDelete: true,
    });

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  test('an admin that is also the signed-in user is protected twice', () => {
    renderRow(fakeAdminUser(), {
      isSelf: true,
      canChangeStatus: true,
      canDelete: true,
    });

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('حساب محمي')).toBeInTheDocument();
  });
});
