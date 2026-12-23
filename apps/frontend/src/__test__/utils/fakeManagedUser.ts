import { UserStatus } from '@/features/user/enums/user.enum';
import { ManagedUser } from '@/features/user/types/userManagement';

export const ADMIN_ROLE = { id: 'role-admin', name: 'ADMIN' };
export const USER_ROLE = { id: 'role-user', name: 'USER' };

/** A regular, active, verified user. Override any field. */
export const fakeManagedUser = (
  overrides: Partial<ManagedUser> = {},
): ManagedUser => ({
  id: 'user-1',
  username: 'reader',
  email: 'reader@example.com',
  avatar: null,
  authProvider: null,
  roleId: USER_ROLE.id,
  role: USER_ROLE,
  status: UserStatus.Active,
  isVerified: true,
  createdAt: '2026-03-15T12:00:00.000Z',
  updatedAt: '2026-03-16T12:00:00.000Z',
  lastLogin: '2026-04-20T12:00:00.000Z',
  ...overrides,
});

export const fakeAdminUser = (overrides: Partial<ManagedUser> = {}) =>
  fakeManagedUser({
    id: 'admin-1',
    username: 'boss',
    email: 'boss@example.com',
    roleId: ADMIN_ROLE.id,
    role: ADMIN_ROLE,
    ...overrides,
  });

/** The shape `fetchMany` resolves to. */
export const fakeUsersPage = (
  users: ManagedUser[],
  pagination: Partial<{
    page: number;
    pages: number;
    total: number;
    resultsNumber: number;
  }> = {},
) => ({
  data: users,
  pagination: {
    page: 1,
    pages: 1,
    total: users.length,
    resultsNumber: users.length,
    ...pagination,
  },
});
