import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import DashboardUsersPage from './page';

jest.mock('@/features/user/components/UsersManager', () => ({
  __esModule: true,
  default: () => <div data-testid="users-manager" />,
}));

describe('/dashboard/users page', () => {
  test('renders the users manager', () => {
    render(<DashboardUsersPage />);

    expect(screen.getByTestId('users-manager')).toBeInTheDocument();
  });
});
