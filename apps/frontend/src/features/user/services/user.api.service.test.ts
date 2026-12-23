import { UserStatus } from '@manga-online/contracts';
import { USER_APIS } from '../apis/user.api';
import {
  fakeManagedUser,
  fakeUsersPage,
} from '@/__test__/utils/fakeManagedUser';

const mockFetchMany = jest.fn();
const mockFetchOne = jest.fn();

jest.mock('@/lib/api/clientResponse', () => ({
  ClientResponser: jest.fn().mockImplementation(() => ({
    fetchMany: mockFetchMany,
    fetchOne: mockFetchOne,
  })),
}));

import { UserApiService } from './user.api.service';

beforeEach(() => {
  mockFetchMany.mockReset();
  mockFetchOne.mockReset();
});

describe('UserApiService.getManaged', () => {
  const query = { page: 2, q: 'sara', status: UserStatus.banned };

  test('lists users through the management endpoint and returns the page', async () => {
    const page = fakeUsersPage([fakeManagedUser()], { page: 2, pages: 4 });
    mockFetchMany.mockResolvedValue(page);

    await expect(UserApiService.getManaged(query)).resolves.toBe(page);

    expect(mockFetchMany).toHaveBeenCalledTimes(1);
    expect(mockFetchMany).toHaveBeenCalledWith(
      USER_APIS.getManaged.url(query),
      expect.objectContaining({
        options: USER_APIS.getManaged.options,
        defaultErrorMsg: expect.any(String),
      }),
    );
  });

  test('lets the failure reach the caller', async () => {
    mockFetchMany.mockRejectedValue(new Error('لا تملك الصلاحية'));

    await expect(UserApiService.getManaged(query)).rejects.toThrow(
      'لا تملك الصلاحية',
    );
  });
});

describe('UserApiService.updateStatus', () => {
  test('patches the status of the given user', async () => {
    const updated = fakeManagedUser({ status: UserStatus.banned });
    mockFetchOne.mockResolvedValue(updated);

    await expect(
      UserApiService.updateStatus({ id: 'user-1', status: UserStatus.banned }),
    ).resolves.toBe(updated);

    const [url, config] = mockFetchOne.mock.calls[0];

    expect(url).toBe(USER_APIS.updateStatus.url('user-1'));
    expect(config.options.method).toBe('PATCH');
    expect(JSON.parse(config.options.body)).toEqual({ status: 'banned' });
    expect(config.defaultErrorMsg).toEqual(expect.any(String));
  });

  test('surfaces the server refusal message, e.g. a protected admin', async () => {
    mockFetchOne.mockRejectedValue(new Error('حسابات المشرفين محمية'));

    await expect(
      UserApiService.updateStatus({ id: 'admin-1', status: UserStatus.banned }),
    ).rejects.toThrow('حسابات المشرفين محمية');
  });
});

describe('UserApiService.deleteCompletely', () => {
  test('deletes the given user and nothing else', async () => {
    mockFetchOne.mockResolvedValue({});

    await UserApiService.deleteCompletely('user-1');

    expect(mockFetchOne).toHaveBeenCalledTimes(1);

    const [url, config] = mockFetchOne.mock.calls[0];

    expect(url).toBe(USER_APIS.deleteCompletely.url('user-1'));
    expect(config.options.method).toBe('DELETE');
    expect(config.options.body).toBeUndefined();
  });

  test('lets a refusal reach the caller', async () => {
    mockFetchOne.mockRejectedValue(new Error('لهذا المستخدم محتوى'));

    await expect(UserApiService.deleteCompletely('user-1')).rejects.toThrow(
      'لهذا المستخدم محتوى',
    );
  });
});
