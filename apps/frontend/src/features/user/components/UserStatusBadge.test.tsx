import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { USER_STATUS_LABELS } from '../enums/user.enum';
import { UserStatus } from '@manga-online/contracts';
import UserStatusBadge from './UserStatusBadge';

describe('UserStatusBadge', () => {
  test.each(Object.values(UserStatus))(
    'shows the label of the status "%s" as text, not only as a colour',
    (status) => {
      render(<UserStatusBadge status={status} />);

      expect(screen.getByText(USER_STATUS_LABELS[status])).toBeInTheDocument();
    },
  );

  test('gives each status its own look', () => {
    const classes = Object.values(UserStatus).map((status) => {
      const { unmount } = render(<UserStatusBadge status={status} />);
      const className = screen.getByText(USER_STATUS_LABELS[status]).className;
      unmount();

      return className;
    });

    expect(new Set(classes).size).toBe(classes.length);
  });

  test('marks a ban as a danger and an active account as fine', () => {
    render(
      <>
        <UserStatusBadge status={UserStatus.banned} />
        <UserStatusBadge status={UserStatus.active} />
      </>,
    );

    expect(
      screen.getByText(USER_STATUS_LABELS[UserStatus.banned]).className,
    ).toMatch(/red/);
    expect(
      screen.getByText(USER_STATUS_LABELS[UserStatus.active]).className,
    ).toMatch(/green/);
  });
});
