import { jsonResponse } from '@/__test__/utils/dashboardManga';
import { ComictypeApiService } from './comictype.api.service';

const fetchMock = global.fetch as jest.Mock;

describe('ComictypeApiService (manga form)', () => {
  beforeEach(() => fetchMock.mockReset());

  it('lists the comic types sorted by label', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        status: 'success',
        data: [{ id: 't1', label: 'مانجا' }],
        metadata: { page: 1, pages: 1, limit: 100, total: 1 },
      }),
    );

    const types = await ComictypeApiService.getAll();

    const [url] = fetchMock.mock.calls[0] as [string];
    expect(url).toMatch(/\/comictypes\?limit=100&sortBy=label&sortOrder=ASC$/);
    expect(types).toEqual([{ id: 't1', label: 'مانجا' }]);
  });

  it('throws when the list cannot be read', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { status: 'error', message: 'خطأ' },
        { ok: false, status: 500 },
      ),
    );

    await expect(ComictypeApiService.getAll()).rejects.toThrow('خطأ');
  });
});
