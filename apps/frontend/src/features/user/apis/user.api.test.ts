import { API_BASE } from '@/config/api';
import { USER_APIS, USER_ROUTE } from './user.api';
import { UserStatus } from '@manga-online/contracts';

const parse = (url: string) => new URL(url, 'http://localhost');

describe('USER_ROUTE', () => {
  test('is the users collection of the API', () => {
    expect(USER_ROUTE).toBe(`${API_BASE}/users`);
  });
});

describe('USER_APIS.getManaged', () => {
  const { url, options } = USER_APIS.getManaged;

  test('targets the users collection', () => {
    expect(url({ page: 1 }).startsWith(`${USER_ROUTE}?`)).toBe(true);
  });

  test('asks for the page, newest first', () => {
    const { searchParams } = parse(url({ page: 3 }));

    expect(searchParams.get('page')).toBe('3');
    expect(searchParams.get('sortBy')).toBe('createdAt');
    expect(searchParams.get('sortOrder')).toBe('DESC');
  });

  test('sends no filter when none is set', () => {
    const { searchParams } = parse(url({ page: 1 }));

    expect(searchParams.has('q')).toBe(false);
    expect(searchParams.has('status')).toBe(false);
  });

  test('ignores an empty search text', () => {
    expect(parse(url({ page: 1, q: '' })).searchParams.has('q')).toBe(false);
  });

  test('sends the search text and the status filter', () => {
    const { searchParams } = parse(
      url({ page: 2, q: 'sara', status: UserStatus.banned }),
    );

    expect(searchParams.get('q')).toBe('sara');
    expect(searchParams.get('status')).toBe('banned');
    expect(searchParams.get('page')).toBe('2');
  });

  // The search box is free text: it must never add or override a parameter.
  test('encodes a search text that looks like more parameters', () => {
    const { searchParams } = parse(url({ page: 1, q: 'a&status=active#x=1' }));

    expect(searchParams.get('q')).toBe('a&status=active#x=1');
    expect(searchParams.has('status')).toBe(false);
    expect(searchParams.has('x')).toBe(false);
  });

  test('keeps non-latin search text intact', () => {
    expect(parse(url({ page: 1, q: 'محمد' })).searchParams.get('q')).toBe(
      'محمد',
    );
  });

  test('is a credentialed GET', () => {
    expect(options).toEqual({ method: 'GET', credentials: 'include' });
  });
});

describe('USER_APIS.updateStatus', () => {
  const { url, options } = USER_APIS.updateStatus;

  test('targets the status of one user', () => {
    expect(url('abc-123')).toBe(`${USER_ROUTE}/abc-123/status`);
  });

  test('encodes the id as a single path segment', () => {
    expect(url('a/b?x=1')).toBe(`${USER_ROUTE}/a%2Fb%3Fx%3D1/status`);
  });

  test('is a credentialed PATCH', () => {
    const request = options(UserStatus.banned);

    expect(request.method).toBe('PATCH');
    expect(request.credentials).toBe('include');
  });

  test.each(Object.values(UserStatus))(
    'sends only the status "%s" in the body',
    (status) => {
      expect(JSON.parse(options(status).body)).toEqual({ status });
    },
  );
});

describe('USER_APIS.deleteCompletely', () => {
  const { url, options } = USER_APIS.deleteCompletely;

  test('targets one user', () => {
    expect(url('abc-123')).toBe(`${USER_ROUTE}/abc-123`);
  });

  test('encodes the id as a single path segment', () => {
    expect(url('../me')).toBe(`${USER_ROUTE}/..%2Fme`);
  });

  test('is a credentialed DELETE with no body', () => {
    expect(options).toEqual({ method: 'DELETE', credentials: 'include' });
  });
});
