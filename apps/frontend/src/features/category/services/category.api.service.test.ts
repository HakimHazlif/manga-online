import { jsonResponse, makeCategory } from '@/__test__/utils/dashboardManga';
import { CategoryApiService } from './category.api.service';

const fetchMock = global.fetch as jest.Mock;

describe('CategoryApiService (manga form)', () => {
  beforeEach(() => fetchMock.mockReset());

  it('lists up to 100 categories sorted by name', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        status: 'success',
        data: [makeCategory('c1', 'أكشن')],
        metadata: { page: 1, pages: 1, limit: 100, total: 1 },
      }),
    );

    const categories = await CategoryApiService.getAll();

    const [url] = fetchMock.mock.calls[0] as [string];
    expect(url).toMatch(/\/categories\?limit=100&sortBy=name&sortOrder=ASC$/);
    expect(categories).toHaveLength(1);
  });

  it('creates a category with a JSON body and the session cookie (add_category)', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        status: 'success',
        data: makeCategory('c9', 'دراما', 'drama'),
      }),
    );

    const created = await CategoryApiService.create({
      name: 'دراما',
      slug: 'drama',
    });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/categories$/);
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');
    expect(JSON.parse(init.body as string)).toEqual({
      name: 'دراما',
      slug: 'drama',
    });
    expect((init.headers as Headers).get('Content-Type')).toBe(
      'application/json',
    );
    expect(created.id).toBe('c9');
  });

  it('throws the message of the server when the user may not create categories', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { status: 'fail', message: 'غير مسموح لك بالقيام بهذا الإجراء' },
        { ok: false, status: 403 },
      ),
    );

    await expect(
      CategoryApiService.create({ name: 'دراما', slug: 'drama' }),
    ).rejects.toThrow('غير مسموح');
  });
});
